import next from 'eslint-config-next/core-web-vitals';

const config = [
  { ignores: ['.next/**', 'node_modules/**'] },
  ...next,
  // O'zbek matnida apostrof juda ko'p, shu qoida faqat shovqin beradi
  { rules: { 'react/no-unescaped-entities': 'off' } },
  { files: ['src/data/challenges/*.js'], rules: { 'import/no-anonymous-default-export': 'off' } },
];
export default config;
