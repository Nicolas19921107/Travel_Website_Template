import js from '@eslint/js'
import ts from 'typescript-eslint'
import vue from 'eslint-plugin-vue'
export default [
 { ignores: ['dist/**','node_modules/**','coverage/**'] },
 js.configs.recommended,
 ...ts.configs.recommended,
 ...vue.configs['flat/essential'],
 { files:['scripts/*.mjs'], languageOptions:{globals:{console:'readonly'}} },
 { files:['**/*.vue'], languageOptions:{parserOptions:{parser:ts.parser}}, rules:{'vue/multi-word-component-names':'off'} },
 { files:['**/*.ts','**/*.vue'], rules:{'no-undef':'off'} }
]
