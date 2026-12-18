# ${t('choco.install')}
powershell -c "irm https://community.chocolatey.org/install.ps1|iex"

# ${t('common.installNode')}
choco install nodejs --version="${props.release.version}"
