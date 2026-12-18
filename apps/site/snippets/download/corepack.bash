${props.installMethod === 'VP' ?
  '' :
  `# ${t('corepack.install')}
npm install -g corepack`
}
