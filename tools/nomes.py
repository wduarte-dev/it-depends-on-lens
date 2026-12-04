# Gera js/names.js a partir do dataset genero-nomes (Censo IBGE 2010, via Brasil.io).
# Uso: python3 tools/nomes.py [minimo_de_registros=300]
# Guarda só as exceções à heurística (termina em "a" = F; termina em o/r/i/u/l/s/n = M), pra caber em ~55 KB.
import csv, gzip, io, os, sys, urllib.request

th = int(sys.argv[1]) if len(sys.argv) > 1 else 300
url = 'https://data.brasil.io/dataset/genero-nomes/nomes.csv.gz'
raw = urllib.request.urlopen(url).read()
F, M, A = [], [], []
for r in csv.DictReader(io.TextIOWrapper(gzip.GzipFile(fileobj=io.BytesIO(raw)), 'utf-8')):
    t = int(r['frequency_total'] or 0)
    if t < th: continue
    fe, ma = int(r['frequency_female'] or 0), int(r['frequency_male'] or 0)
    n, p = r['first_name'].lower(), fe / (fe + ma)
    (F if p >= .85 else M if p <= .15 else A).append(n)
heur = lambda n: 'F' if n.endswith('a') else 'M' if n[-1] in 'oriulsn' else '?'
F = [n for n in F if heur(n) != 'F']; M = [n for n in M if heur(n) != 'M']
out = os.path.join(os.path.dirname(__file__), '..', 'js', 'names.js')
with open(out, 'w') as f:
    f.write("// Nomes do Censo IBGE 2010 (dataset genero-nomes do Brasil.io), com %d+ registros. Só as EXCEÇÕES à regra 'termina em a = feminino':\n" % th)
    f.write("// F = femininos fora da regra, M = masculinos fora da regra, A = ambíguos (15 a 85%). Gerado por tools/nomes.py\n")
    f.write("const NAMES_DB={F:'%s',M:'%s',A:'%s'};\n" % (' '.join(F), ' '.join(M), ' '.join(A)))
print('F', len(F), 'M', len(M), 'A', len(A))
