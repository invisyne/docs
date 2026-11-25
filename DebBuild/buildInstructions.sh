#!/bin/bash

VERSION_DEFAULT="x.x.x"
VERSION_NEW="$1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE_NAME="edge.documentation"
IMAGE_NAME="edge-documentation"
DEBDEFAULT="${IMAGE_NAME}"
DEBTMP="${IMAGE_NAME}_inst_${VERSION_NEW}"
BUILD_ROOT="/tmp/${PACKAGE_NAME}"

echo "start to build ${PACKAGE_NAME} deb pack v${VERSION_NEW}"

mkdir -p "${BUILD_ROOT}/DEBIAN"
mkdir -p "${BUILD_ROOT}/tmp/${DEBTMP}"
mkdir -p "${BUILD_ROOT}/etc/crawler/compose/app"
mkdir -p "${BUILD_ROOT}/etc/crawler/proxy/proxy-locations.d"
mkdir -p "${BUILD_ROOT}/etc/crawler/proxy/proxy-upstreams.d"

cp "${SCRIPT_DIR}/controlFiles/"* "${BUILD_ROOT}/DEBIAN/"
cp "${SCRIPT_DIR}/compose/app.documentation.yml" "${BUILD_ROOT}/etc/crawler/compose/app/"
cp "${SCRIPT_DIR}/proxy/proxy-locations.d/docu.conf.open" "${BUILD_ROOT}/etc/crawler/proxy/proxy-locations.d/"
cp "${SCRIPT_DIR}/proxy/proxy-upstreams.d/app.documentation.conf" "${BUILD_ROOT}/etc/crawler/proxy/proxy-upstreams.d/"

CONTROL_FILE="${BUILD_ROOT}/DEBIAN/control"
POSTINST_FILE="${BUILD_ROOT}/DEBIAN/postinst"
PREINST_FILE="${BUILD_ROOT}/DEBIAN/preinst"
COMPOSE_FILE="${BUILD_ROOT}/etc/crawler/compose/app/app.documentation.yml"

sed -i "s/Version: ${VERSION_DEFAULT}/Version: ${VERSION_NEW}/" "${CONTROL_FILE}"
sed -i "s/VERSION=${VERSION_DEFAULT}/VERSION=${VERSION_NEW}/" "${POSTINST_FILE}"
sed -i "s/DEBTMP=${DEBDEFAULT}/DEBTMP=${DEBTMP}/" "${POSTINST_FILE}"
sed -i "s/VERSION=${VERSION_DEFAULT}/VERSION=${VERSION_NEW}/" "${PREINST_FILE}"
sed -i "s|image: ${IMAGE_NAME}:.*|image: ${IMAGE_NAME}:${VERSION_NEW}|" "${COMPOSE_FILE}"

mv "/tmp/${IMAGE_NAME}_${VERSION_NEW}.tar" "${BUILD_ROOT}/tmp/${DEBTMP}/${IMAGE_NAME}_${VERSION_NEW}.tar"

chmod 0555 "${BUILD_ROOT}/DEBIAN/preinst"
chmod 0555 "${BUILD_ROOT}/DEBIAN/postinst"
chmod 0555 "${BUILD_ROOT}/DEBIAN/control"

dpkg-deb --build "${BUILD_ROOT}"

mv "/tmp/${PACKAGE_NAME}.deb" "/tmp/${PACKAGE_NAME}_${VERSION_NEW}.deb"

echo "finish build ${PACKAGE_NAME} deb pack v${VERSION_NEW}"
