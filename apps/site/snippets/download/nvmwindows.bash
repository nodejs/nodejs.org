# ${t('nvmWindows.notice')}

# ${t('nvmWindows.install')}
winget install nvm-windows

# ${t('common.installNode')}
nvm install ${props.release.major}
