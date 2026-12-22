SUMMARY = "Thomas Roos' business card for the terminal"
DESCRIPTION = "The contact as a vCard file, a script that prints it as a card, \
and a login greeting that runs it."
HOMEPAGE = "https://www.roosesweb.de"
LICENSE = "MIT"
LIC_FILES_CHKSUM = "file://${COMMON_LICENSE_DIR}/MIT;md5=0835ade698e0bcf8506ecda2f7b4f302"

SRC_URI = "file://thomas-roos.vcf file://card file://vcard.sh"
S = "${UNPACKDIR}"

inherit allarch

do_install() {
	install -Dm0755 ${S}/card ${D}${bindir}/card
	install -Dm0644 ${S}/vcard.sh ${D}${sysconfdir}/profile.d/vcard.sh
	# (at) keeps address harvesters off the source.
	install -d ${D}/root
	sed 's/(at)/@/' ${S}/thomas-roos.vcf > ${D}/root/thomas-roos.vcf
}

FILES:${PN} += "/root"
RDEPENDS:${PN} = "busybox"
