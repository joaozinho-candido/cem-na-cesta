# instala.sh destino : cor, pescoço e tristes, a partir de novo/ (e costas-novo/, se pronto)
set -eu; SEM=${SEM:-}; D=$1; rm -rf junta; mkdir -p junta/f junta/t
for f in novo/*.webp; do case $f in *-triste.webp) cp $f junta/t/;; *-dorme.webp) ;; *) cp $f junta/f/;; esac; done
if [ -z "$SEM" ]; then cp costas-novo/*.webp junta/f/; fi
v/bin/python cor.py junta/f $D
# pescoço só nas cabeças recém-copiadas (as tristes antigas são refeitas em seguida)
rm -f $D/*-triste.webp
v/bin/python pescoco.py $D
sed "s#/home/user/cem-na-cesta/bonecos#$D#g;s#'saida'#'junta/f'#g;s#'triste'#'junta/t'#g;s#'triste/'#'junta/t/'#" levat.py > levan.py
v/bin/python levan.py

mkdir -p junta/d; cp novo/stephen-curry-dorme.webp junta/d/stephen-curry-triste.webp
mv $D/stephen-curry-triste.webp junta/guarda.webp
sed "s#junta/t#junta/d#g" levan.py > levad.py; v/bin/python levad.py; mv $D/stephen-curry-triste.webp $D/stephen-curry-dorme.webp; mv junta/guarda.webp $D/stephen-curry-triste.webp
