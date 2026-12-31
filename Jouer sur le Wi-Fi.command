#!/bin/zsh
cd "${0:A:h}"
if [[ -x /Applications/ChatGPT.app/Contents/Resources/node ]]; then
  exec /Applications/ChatGPT.app/Contents/Resources/node server/lan.cjs --open
elif command -v node >/dev/null; then
  exec node server/lan.cjs --open
else
  echo "Node.js 22 ou plus récent est nécessaire sur l’ordinateur."
fi
