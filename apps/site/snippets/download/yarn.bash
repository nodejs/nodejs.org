${props.installMethod === 'VP' ?
  '' :
  `# ${t('yarn.install')}
corepack enable yarn`
}

# ${t('yarn.verify')}
yarn -v
