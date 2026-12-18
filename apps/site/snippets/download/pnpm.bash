${props.installMethod === 'VP' ?
  '' :
  `# ${t('pnpm.install')}
corepack enable pnpm`
}

# ${t('pnpm.verify')}
pnpm -v
