# ${t('asdf.osSpecific')}
# ${t('common.referToDocs', { url: 'https://asdf-vm.com/guide/getting-started.html' })}
# ${t('asdf.syntaxNote')}

# ${t('asdf.installPlugin')}
asdf plugin add nodejs https://github.com/asdf-vm/asdf-nodejs.git

# ${t('common.installNode')}
asdf install nodejs ${props.release.version}

# ${t('asdf.setDefault')}
asdf set --home nodejs ${props.release.version}
