require recipes-core/images/unkernel-image-tiny.bb

SUMMARY = "Thomas Roos' business card: a Linux that boots in the browser"
DESCRIPTION = "unkernel-image-tiny with the card as its login greeting."
LICENSE = "MIT"

IMAGE_INSTALL += "vcard"
