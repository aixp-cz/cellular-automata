"""Optional scientific figure. Uses project-local matplotlib if available."""
from pathlib import Path
import sys
import json

ROOT = Path(__file__).resolve().parents[1]
if (ROOT / '.plot-tools').exists():
    sys.path.insert(0, str(ROOT / '.plot-tools'))
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter

data = json.loads((ROOT / 'data/prior.json').read_text(encoding='utf-8'))['points']
p = [r['p'] for r in data]
paper, ink, muted, accent, teal = '#f4f1e9', '#172c2d', '#576b69', '#ae4228', '#27676c'
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'text.color':ink,'axes.labelcolor':ink,'xtick.color':muted,'ytick.color':muted,'axes.edgecolor':'#bcc7bd','figure.facecolor':paper,'axes.facecolor':paper})
fig, axes = plt.subplots(1, 2, figsize=(11.8, 5.4))
fig.subplots_adjust(left=.075, right=.965, bottom=.20, top=.70, wspace=.24)
fig.text(.075, .92, 'Stejné dvě minulosti. Jiná jistota.', fontsize=23, fontweight='normal')
fig.text(.075, .845, 'Pravidlo 90 · 17 buněk · po 8 krocích', fontsize=12, color=muted)
fig.text(.075, .795, 'Počáteční buňky jsou nezávislé; jednička má pravděpodobnost p.', fontsize=10, color=muted)
for ax in axes:
    ax.spines[['top','right']].set_visible(False)
    ax.set_xlim(0, 1)
    ax.set_xticks([0,.1,.25,.5,.75,.9,1])
    ax.grid(axis='y', color='#dce1d6', linewidth=.8)
    ax.set_xlabel('Pravděpodobnost původní jedničky p', labelpad=12)
axes[0].plot(p, [r['pastUncertainty'] for r in data], color=accent, linewidth=2.6)
axes[0].set_ylim(0,1.08)
axes[0].set_yticks([0,.25,.5,.75,1])
axes[0].set_ylabel('Zbývající nejistota o celém počátku [bit]', labelpad=10)
axes[0].scatter([.1,.5], [data[10]['pastUncertainty'],1], color=accent, s=24,zorder=3)
axes[0].annotate('p = 0,5: chybí 1 bit', xy=(.5,1), xytext=(.44,.80), fontsize=9, arrowprops={'arrowstyle':'-','color':muted})
axes[1].plot(p, [r['mapAccuracy'] for r in data], color=teal, linewidth=2.6)
axes[1].set_ylim(.48,1.035)
axes[1].set_yticks([.5,.6,.7,.8,.9,1])
axes[1].yaxis.set_major_formatter(PercentFormatter(1))
axes[1].set_ylabel('Úspěšnost optimálního odhadu celého počátku', labelpad=10)
axes[1].scatter([.1,.5], [data[10]['mapAccuracy'],.5], color=teal, s=24,zorder=3)
axes[1].annotate('p = 0,1: 99,9989 %',xy=(.1,data[10]['mapAccuracy']),xytext=(.23,.87),fontsize=9,arrowprops={'arrowstyle':'-','color':muted})
fig.text(.075,.065,'Úplný vážený výčet 131 072 počátků; kontrola nezávislým součtem komplementárních párů.',fontsize=9,color=muted)
fig.text(.075,.025,'Vysoká úspěšnost odhadu neznamená jedinečnou minulost. Pro 0 < p < 1 zůstávají dvě možnosti.',fontsize=9,color=muted)
(ROOT / 'evidence').mkdir(exist_ok=True)
fig.savefig(ROOT / 'evidence/prior-sensitivity.png', dpi=170, facecolor=paper)
fig.savefig(ROOT / 'evidence/prior-sensitivity.svg', facecolor=paper)
plt.close(fig)
print('Saved evidence/prior-sensitivity.png and .svg')
