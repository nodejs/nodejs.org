# ${t('docker.osSpecific')}
# ${t('common.referToDocs', { url: 'https://docker.com/get-started/' })}

# ${t('docker.pullImage')}
docker pull node:${props.release.status === 'Alpha' ? props.release.version + '-trixie-slim' : props.release.major + '-slim'}

# ${t('docker.runContainer')}
docker run -it --rm --entrypoint sh node:${props.release.status === 'Alpha' ? props.release.version + '-trixie-slim' : props.release.major + '-slim'}
