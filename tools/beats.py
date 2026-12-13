# python beats.py in.mp3 out.json  -> beats (s) + bar position (1..4)
import sys,json
from madmom.features.downbeats import RNNDownBeatProcessor, DBNDownBeatTrackingProcessor
act=RNNDownBeatProcessor()(sys.argv[1])
db=DBNDownBeatTrackingProcessor(beats_per_bar=[4],fps=100)(act)
json.dump({"beats":[round(float(t),3) for t in db[:,0]],"pos":[int(p) for p in db[:,1]]},open(sys.argv[2],'w'))
