import * as fs from 'node:fs'
import * as path from 'node:path'
import ts from 'typescript'
import type { Install } from './packages.ts'

const OPTIONS: ts.CompilerOptions = {
  strict: true,
  noEmit: true,
  // With NodeNext, the declarations in `core` have errors of their own on main.
  skipLibCheck: true,
  jsx: ts.JsxEmit.ReactJSX,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  types: [],
}

const NODE_NEXT: ts.CompilerOptions = {
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
}

/** Compiler errors for `fixtures/usage.tsx` against one build. */
export const checkFixture = (install: Install) => {
  const file = path.join(install, 'usage.tsx')
  fs.cpSync(path.join(import.meta.dirname, 'fixtures/usage.tsx'), file)
  return Object.entries({ bundler: {}, nodenext: NODE_NEXT }).flatMap(
    ([resolution, options]) => {
      const program = ts.createProgram([file], { ...OPTIONS, ...options })
      return ts.getPreEmitDiagnostics(program).map((diagnostic) => {
        const { line } = diagnostic.file
          ? ts.getLineAndCharacterOfPosition(diagnostic.file, diagnostic.start!)
          : { line: 0 }
        const source = path.relative(install, diagnostic.file?.fileName ?? '')
        const message = ts.flattenDiagnosticMessageText(
          diagnostic.messageText,
          ' ',
        )
        return `${source}:${line + 1} with ${resolution} resolution: ${message}`
      })
    },
  )
}

/**
 * Compares the declared type of every export. Two types match when each is
 * assignable to the other, so a shorter way to write the same type passes.
 */
export const compareTypes = (
  reference: Install,
  candidate: Install,
  specifiers: string[],
) => {
  const importAll = (install: Install) => {
    const file = path.join(install, 'all-entry-points.ts')
    fs.writeFileSync(
      file,
      specifiers.map((specifier) => `import '${specifier}'\n`).join(''),
    )
    return file
  }
  const files = [importAll(reference), importAll(candidate)]
  // TypeScript loads a package only once per name and version, which would
  // compare the reference with itself. Another version keeps the two apart.
  const host = ts.createCompilerHost(OPTIONS)
  const { readFile } = host
  host.readFile = (file) => {
    const text = readFile(file)
    return file.startsWith(candidate) && file.endsWith('package.json')
      ? text?.replace('"version": "', '"version": "0.0.0-')
      : text
  }
  const program = ts.createProgram(files, OPTIONS, host)
  const checker = program.getTypeChecker()

  const exportsOf = (file: string) => {
    const source = program.getSourceFile(file)!
    return source.statements.map((statement) => {
      const module = checker.getSymbolAtLocation(
        (statement as ts.ImportDeclaration).moduleSpecifier,
      )
      return (
        module &&
        new Map(
          checker
            .getExportsOfModule(module)
            .map((symbol) => [
              symbol.name,
              symbol.flags & ts.SymbolFlags.Alias
                ? checker.getAliasedSymbol(symbol)
                : symbol,
            ]),
        )
      )
    })
  }
  const typesOf = (symbol: ts.Symbol) => [
    symbol.flags & ts.SymbolFlags.Value
      ? checker.getTypeOfSymbol(symbol)
      : undefined,
    symbol.flags & ts.SymbolFlags.Type
      ? checker.getDeclaredTypeOfSymbol(symbol)
      : undefined,
  ]
  const isAny = (type: ts.Type) => Boolean(type.flags & ts.TypeFlags.Any)
  const same = (a?: ts.Type, b?: ts.Type) =>
    a && b
      ? isAny(a) === isAny(b) &&
        checker.isTypeAssignableTo(a, b) &&
        checker.isTypeAssignableTo(b, a)
      : a === b

  const failures: string[] = []
  const [before, after] = files.map(exportsOf) as [
    ReturnType<typeof exportsOf>,
    ReturnType<typeof exportsOf>,
  ]
  specifiers.forEach((specifier, i) => {
    const old = before[i]
    const current = after[i]
    if (!old || !current) {
      if (old) failures.push(`${specifier} has no types`)
      return
    }
    for (const name of new Set([...old.keys(), ...current.keys()])) {
      const a = old.get(name)
      const b = current.get(name)
      if (!a || !b) {
        failures.push(
          `${specifier}: the type of ${name} is ${a ? 'missing' : 'new'}`,
        )
      } else if (!typesOf(a).every((type, j) => same(type, typesOf(b)[j]))) {
        failures.push(`${specifier}: the type of ${name} is different`)
      }
    }
  })
  return failures
}
