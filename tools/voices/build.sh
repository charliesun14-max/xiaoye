#!/bin/bash
# RHVoice for the browser: rh.js and rh.wasm in $1/out. Ubuntu 24.04:
#   apt-get install emscripten libboost1.83-dev libutfcpp-dev librapidxml-dev rhvoice-english && apt-get source rhvoice   (needs deb-src)
#   bash tools/voices/build.sh <empty folder> <folder with the RHVoice source>, then node tools/voices/names.mjs && python3 tools/voices/pack.py <empty folder>/out
set -e; W=$(realpath "$1"); R=$(realpath "$2"); H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$W/inc" "$W/o" "$W/out"; cd "$R"
grep -q xy_range src/core/std_hts_engine_impl.cpp || patch -p1 < "$H/xiaoye.patch"
ln -sfn /usr/include/boost "$W/inc/boost"; ln -sfn /usr/include/rapidxml "$W/inc/rapidxml"; cp -rL /usr/include/utf8cpp/* /usr/include/rapidxml/* "$W/inc/"
printf '#pragma once\nconst char CONFIG_PATH[]="/c";\nconst char DATA_PATH[]="/d";\n' > src/core/config.h
printf '#pragma once\n#ifndef RHVOICE_GLOBAL_CONFIG_INCLUDED\n#define RHVOICE_GLOBAL_CONFIG_INCLUDED\n#define ENABLE_MAGE 0\n#define ENABLE_SONIC 0\n#define ENABLE_PKG 0\nconst char VERSION[]="1.8.0";\n#endif\n' > src/include/core/config.h
cd src; export W F="-O2 -fexceptions -DNDEBUG" I="-Iinclude -Icore -Ithird-party/hts_engine -I$W/inc"
one() { o=$W/o/$(basename "$1").o; case $1 in *.c) emcc $F $I -c "$1" -o "$o";; *) em++ -std=c++11 $F $I -c "$1" -o "$o";; esac; }; export -f one
ls core/*.cpp lib/lib.cpp third-party/hts_engine/HTS_*.c "$H/xy.cpp" | grep -v 'mage\|emoji_data\|unidata' | xargs -P4 -I{} bash -c 'one {}'
em++ $F "$W"/o/*.o -o "$W/out/rh.js" -s MODULARIZE=1 -s EXPORT_NAME=RH -s EXPORT_ES6=1 -s USE_ES6_IMPORT_META=0 -s ALLOW_MEMORY_GROWTH=1 -s INITIAL_MEMORY=12582912 -s TOTAL_STACK=1048576 -s MEMORY_GROWTH_GEOMETRIC_STEP=0.08 -s FORCE_FILESYSTEM=1 -s ENVIRONMENT=worker -s EXPORTED_RUNTIME_METHODS=FS,ccall,HEAP16,HEAP32
