#!/bin/sh
# usage: tools/sheet.sh name cols cellWidth  ->  captures/name.jpg
cd "$(dirname "$0")/../captures" && n=$(ls $1-[0-9][0-9].jpg | wc -l) && r=$(( (n + $2 - 1) / $2 )) && ffmpeg -v error -y -i $1-%02d.jpg -vf "scale=$3:-1,tile=$2x$r" -frames:v 1 sheet-$1.jpg
