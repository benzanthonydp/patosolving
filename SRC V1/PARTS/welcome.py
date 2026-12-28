# -*- coding: utf-8 -*-
"""Build-time clinical Welcome Back scenes and cast for PatoSolving.

PARTS/pb.js is 1 of 5 byte-identical shared files with PatoCOPAR 9.5.6 and must
never be edited on disk. build.py calls patch(pb_source) in memory during build.
"""
import re

SCENES = r'''
  var W5X={
    ward:function(){
      return w5R("w5-wa",[[0,0,72,60]])
        +w5R("w5-gl",[[6,10,20,20]])
        +w5R("w5-cl",[[5,9,22,2],[5,29,22,2],[15,10,2,20],[5,9,2,22],[25,9,2,22]])
        +w5R("w5-dk",[[44,12,2,46],[39,56,12,2],[41,12,8,2]])
        +w5R("w5-cl",[[47,14,7,13]])
        +w5R("w5-lf",[[48,19,5,7]])
        +w5R("w5-gl",[[50,27,1,12]])
        +w5R("w5-cl",[[57,10,10,12]])
        +w5R("w5-cr",[[61,12,2,8],[59,15,6,2]])
        +w5R("w5-r2",[[0,58,72,3]])
        +w5R("w5-pt",[[0,61,72,23]])
        +w5R("w5-w2",[[0,68,72,1],[0,76,72,1]]);
    },
    station:function(){
      return w5R("w5-wa",[[0,0,72,58]])
        +w5R("w5-cl",[[8,8,20,22]])
        +w5R("w5-cr",[[16,12,4,14],[11,17,14,4]])
        +w5R("w5-dk",[[38,14,26,20]])
        +w5R("w5-gl",[[40,16,22,14]])
        +w5R("w5-lf",[[42,24,4,4],[48,20,4,8],[54,22,4,6]])
        +w5R("w5-dk",[[48,34,6,5]])
        +w5R("w5-r1",[[0,40,72,18]])
        +w5R("w5-r2",[[0,39,72,3],[0,58,72,2]])
        +w5R("w5-cl",[[10,44,14,6],[28,44,8,6]])
        +w5R("w5-pt",[[0,60,72,24]])
        +w5R("w5-w2",[[0,69,72,1],[0,77,72,1]]);
    },
    lab:function(){
      return w5R("w5-wa",[[0,0,72,58]])
        +w5R("w5-dk",[[6,10,60,28]])
        +w5R("w5-cl",[[8,12,56,24]])
        +w5R("w5-lf",[[13,26,5,8],[21,21,5,13],[29,24,5,10],[37,17,5,17]])
        +w5R("w5-cr",[[45,15,5,19]])
        +w5R("w5-sun",[[53,20,6,14]])
        +w5R("w5-r2",[[0,46,72,3],[0,58,72,3]])
        +w5R("w5-cl",[[10,40,5,6],[18,41,5,5],[26,39,5,7]])
        +w5R("w5-lf",[[11,43,3,3],[27,42,3,4]])
        +w5R("w5-cr",[[19,43,3,3]])
        +w5R("w5-pt",[[0,61,72,23]])
        +w5R("w5-w2",[[0,70,72,1],[0,78,72,1]]);
    }
  };
  W5X.barrio=W5X.ward;
  W5X.clinic=W5X.station;
  W5X.hill=W5X.lab;
'''

CAST = (
    '{lolo:{skin:"duck-white",outfit:"coat",glasses:"readers"},'
    'lola:{skin:"cat-calico",outfit:"scrubs-blue",hat:"nurse",glasses:"round"},'
    'nanay:{skin:"goat",outfit:"scrubs-green",hat:"nurse"},'
    'bata:{skin:"duck-yellow",outfit:"scrubs-blue",glasses:"round"},'
    'a:{skin:"cat-orange",outfit:"scrubs-blue",hat:"nurse"},'
    'b:{skin:"duck-white",outfit:"scrubs-green",glasses:"round"},'
    'c:{skin:"cat-gray",outfit:"coat",glasses:"readers"}}'
)


def _one(src, old, new):
    assert src.count(old) == 1, (src.count(old), old[:60])
    return src.replace(old, new)


def patch(pb):
    pb = re.sub(r"var W5C = \{.*?\n.*?\};", lambda m: "var W5C = " + CAST + ";", pb, count=1)
    assert CAST in pb, "Failed to patch W5C clinical cast in pb.js"
    head = "  function w5Scene(k){\n    var s;\n    if("
    pb = _one(pb, head, SCENES + head + "W5X[k])s=W5X[k]();\n    else if(")
    pb = _one(
        pb,
        'W5O=["coat","scrubs-blue","barong","hoodie","scrubs-green","sweater","scarf"],W5H=["nurse","salakot","cap","none"]',
        'W5O=["coat","scrubs-blue","scrubs-green","student-nurse","scrubs-steth"],W5H=["nurse","cap","none"]',
    )
    return pb
