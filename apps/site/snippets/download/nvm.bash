# ${t('nvm.install')}
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash

# ${t('common.inLieuOfRestartingShell')}
\. "$HOME/.nvm/nvm.sh"

# ${t('common.installNode')}
nvm install ${props.release.status === 'Alpha' ? '--only=alpha ' : ''}${props.release.major}
