# ${t('n.install')}
curl -fsSL https://raw.githubusercontent.com/mklement0/n-install/stable/bin/n-install | bash -s ${props.release.major}

# ${t('n.manualInstall')}
#   n install ${props.release.major}
