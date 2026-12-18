# ${t('brew.install')}
curl -o- https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh | bash

# ${t('common.installNode')}
brew install node@${props.release.major}
