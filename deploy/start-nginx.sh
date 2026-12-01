#!/bin/sh
set -eu

# Only accept canonical IPv4 addresses and subnet masks before writing Nginx syntax.
if ! printf '%s\n' "${CALCULO_LAN_IP-}" "${CALCULO_LAN_CIDR-}" | awk -F '[./]' '
  function numeric(s) {return s ~ /^(0|[1-9][0-9]*)$/}
  function octets( i) {
    for(i=1;i<=4;i++) if(!numeric($i)||$i>255) return 0
    return 1
  }
  NR==1 {
    if(NF!=4||!octets()) exit 1
    ip=(($1*256+$2)*256+$3)*256+$4
  }
  NR==2 {
    if(NF!=5||!octets()||!numeric($5)||$5>30) exit 1
    min=$1==10 ? 8 : ($1==172 && $2>=16 && $2<=31 ? 12 : ($1==192 && $2==168 ? 16 : 33))
    if($5<min) exit 1
    size=2^(32-$5)
    base=(($1*256+$2)*256+$3)*256+$4
    if(base%size!=0||ip<=base||ip>=base+size-1) exit 1
  }
  END {if(NR!=2) exit 1}
'; then
  echo 'Configura CALCULO_LAN_IP como una IPv4 del servidor y CALCULO_LAN_CIDR como su subred privada IPv4.' >&2
  exit 1
fi

umask 077
printf 'allow 127.0.0.1;\nallow %s;\ndeny all;\n' "$CALCULO_LAN_CIDR" > /tmp/calculo-lan.conf
exec nginx -g 'daemon off;'
