# The login shell greets with the card.
card
printf '  \033[2mThis is a real Linux %s, in your browser.\n  Try: ls, top, vi, cat *.vcf, card\033[0m\n\n' "$(uname -r)"
