function pa(t) {
  t("EPSG:4326", "+title=WGS 84 (long/lat) +proj=longlat +ellps=WGS84 +datum=WGS84 +units=degrees"), t("EPSG:4269", "+title=NAD83 (long/lat) +proj=longlat +a=6378137.0 +b=6356752.31414036 +ellps=GRS80 +datum=NAD83 +units=degrees"), t("EPSG:3857", "+title=WGS 84 / Pseudo-Mercator +proj=merc +a=6378137 +b=6378137 +lat_ts=0.0 +lon_0=0.0 +x_0=0.0 +y_0=0 +k=1.0 +units=m +nadgrids=@null +no_defs");
  for (var s = 1; s <= 60; ++s)
    t("EPSG:" + (32600 + s), "+proj=utm +zone=" + s + " +datum=WGS84 +units=m"), t("EPSG:" + (32700 + s), "+proj=utm +zone=" + s + " +south +datum=WGS84 +units=m");
  t("EPSG:5041", "+title=WGS 84 / UPS North (E,N) +proj=stere +lat_0=90 +lon_0=0 +k=0.994 +x_0=2000000 +y_0=2000000 +datum=WGS84 +units=m"), t("EPSG:5042", "+title=WGS 84 / UPS South (E,N) +proj=stere +lat_0=-90 +lon_0=0 +k=0.994 +x_0=2000000 +y_0=2000000 +datum=WGS84 +units=m"), t.WGS84 = t["EPSG:4326"], t["EPSG:3785"] = t["EPSG:3857"], t.GOOGLE = t["EPSG:3857"], t["EPSG:900913"] = t["EPSG:3857"], t["EPSG:102113"] = t["EPSG:3857"];
}
var tt = 1, st = 2, lt = 3, ya = 4, ts = 5, ys = 6378137, wa = 6356752314e-3, ws = 0.0066943799901413165, pt = 484813681109536e-20, g = Math.PI / 2, Ea = 0.16666666666666666, va = 0.04722222222222222, Sa = 0.022156084656084655, p = 1e-10, N = 0.017453292519943295, F = 57.29577951308232, P = Math.PI / 4, Gt = Math.PI * 2, C = 3.14159265359, U = {};
U.greenwich = 0;
U.lisbon = -9.131906111111;
U.paris = 2.337229166667;
U.bogota = -74.080916666667;
U.madrid = -3.687938888889;
U.rome = 12.452333333333;
U.bern = 7.439583333333;
U.jakarta = 106.807719444444;
U.ferro = -17.666666666667;
U.brussels = 4.367975;
U.stockholm = 18.058277777778;
U.athens = 23.7163375;
U.oslo = 10.722916666667;
const xa = {
  mm: { to_meter: 1e-3 },
  cm: { to_meter: 0.01 },
  ft: { to_meter: 0.3048 },
  "us-ft": { to_meter: 1200 / 3937 },
  fath: { to_meter: 1.8288 },
  kmi: { to_meter: 1852 },
  "us-ch": { to_meter: 20.1168402336805 },
  "us-mi": { to_meter: 1609.34721869444 },
  km: { to_meter: 1e3 },
  "ind-ft": { to_meter: 0.30479841 },
  "ind-yd": { to_meter: 0.91439523 },
  mi: { to_meter: 1609.344 },
  yd: { to_meter: 0.9144 },
  ch: { to_meter: 20.1168 },
  link: { to_meter: 0.201168 },
  dm: { to_meter: 0.1 },
  in: { to_meter: 0.0254 },
  "ind-ch": { to_meter: 20.11669506 },
  "us-in": { to_meter: 0.025400050800101 },
  "us-yd": { to_meter: 0.914401828803658 }
};
var Es = /[\s_\-\/\(\)]/g;
function J(t, s) {
  if (t[s])
    return t[s];
  for (var a = Object.keys(t), i = s.toLowerCase().replace(Es, ""), e = -1, h, n; ++e < a.length; )
    if (h = a[e], n = h.toLowerCase().replace(Es, ""), n === i)
      return t[h];
}
function ss(t) {
  var s = {}, a = t.split("+").map(function(r) {
    return r.trim();
  }).filter(function(r) {
    return r;
  }).reduce(function(r, o) {
    var l = o.split("=");
    return l.push(!0), r[l[0].toLowerCase()] = l[1], r;
  }, {}), i, e, h, n = {
    proj: function(r) {
      s.projName = ["lonlat", "latlon", "latlong"].includes(r) ? "longlat" : r;
    },
    datum: "datumCode",
    rf: function(r) {
      s.rf = parseFloat(r);
    },
    lat_0: function(r) {
      s.lat0 = r * N;
    },
    lat_1: function(r) {
      s.lat1 = r * N;
    },
    lat_2: function(r) {
      s.lat2 = r * N;
    },
    lat_ts: function(r) {
      s.lat_ts = r * N;
    },
    lon_0: function(r) {
      s.long0 = r * N;
    },
    lon_wrap: function(r) {
      s.long_wrap = parseFloat(r) * N;
    },
    lon_1: function(r) {
      s.long1 = r * N;
    },
    lon_2: function(r) {
      s.long2 = r * N;
    },
    alpha: function(r) {
      s.alpha = parseFloat(r) * N;
    },
    gamma: function(r) {
      s.rectified_grid_angle = parseFloat(r) * N;
    },
    lonc: function(r) {
      s.longc = r * N;
    },
    x_0: function(r) {
      s.x0 = parseFloat(r);
    },
    y_0: function(r) {
      s.y0 = parseFloat(r);
    },
    k_0: function(r) {
      s.k0 = parseFloat(r);
    },
    k: function(r) {
      s.k0 = parseFloat(r);
    },
    a: function(r) {
      s.a = parseFloat(r);
    },
    b: function(r) {
      s.b = parseFloat(r);
    },
    r: function(r) {
      s.a = s.b = parseFloat(r);
    },
    r_a: function() {
      s.R_A = !0;
    },
    zone: function(r) {
      s.zone = parseInt(r, 10);
    },
    south: function() {
      s.utmSouth = !0;
    },
    towgs84: function(r) {
      s.datum_params = r.split(",").map(function(o) {
        return parseFloat(o);
      });
    },
    to_meter: function(r) {
      s.to_meter = parseFloat(r);
    },
    units: function(r) {
      s.units = r;
      var o = J(xa, r);
      o && (s.to_meter = o.to_meter);
    },
    from_greenwich: function(r) {
      s.from_greenwich = r * N;
    },
    pm: function(r) {
      var o = J(U, r);
      s.from_greenwich = (o || parseFloat(r)) * N;
    },
    nadgrids: function(r) {
      r === "@null" ? s.datumCode = "none" : s.nadgrids = r;
    },
    axis: function(r) {
      var o = "ewnsud";
      r.length === 3 && o.indexOf(r.substr(0, 1)) !== -1 && o.indexOf(r.substr(1, 1)) !== -1 && o.indexOf(r.substr(2, 1)) !== -1 && (s.axis = r);
    },
    approx: function() {
      s.approx = !0;
    },
    over: function() {
      s.over = !0;
    }
  };
  for (i in a)
    e = a[i], i in n ? (h = n[i], typeof h == "function" ? h(e) : s[h] = e) : s[i] = e;
  return typeof s.datumCode == "string" && s.datumCode !== "WGS84" && (s.datumCode = s.datumCode.toLowerCase()), s.projStr = t, s;
}
var Ga = 0.017453292519943295;
function ct(t) {
  return t * Ga;
}
function Ds(t) {
  return /^(equirectangular|equidistant[ _]cylindrical)/i.test(t || "");
}
function zs(t) {
  const s = (t.projName || "").toLowerCase().replace(/_/g, " ");
  t.long0 === void 0 && t.longc !== void 0 && (t.long0 = t.longc), !t.lat_ts && t.lat1 && (s === "stereographic south pole" || s === "polar stereographic (variant b)") ? (t.lat0 = ct(t.lat1 > 0 ? 90 : -90), t.lat_ts = t.lat1, delete t.lat1) : !t.lat_ts && t.lat0 && (s === "polar stereographic" || s === "polar stereographic (variant a)") ? (t.lat_ts = t.lat0, t.lat0 = ct(t.lat0 > 0 ? 90 : -90), delete t.lat1) : t.lat_ts === void 0 && t.lat1 !== void 0 && Ds(t.projName) && (t.lat_ts = t.lat1, delete t.lat1);
}
class Pa {
  static getId(s) {
    const a = s.find((i) => Array.isArray(i) && i[0] === "ID");
    return a && a.length >= 3 ? {
      authority: a[1],
      code: this.parseCode(a[2])
    } : null;
  }
  // PROJJSON codes are integers, or strings for codes like IGNF:LURESG
  static parseCode(s) {
    return /^-?\d+$/.test(s) ? parseInt(s, 10) : s;
  }
  static convertUnit(s, a = "unit") {
    if (!s || s.length < 3)
      return { type: a, name: "unknown", conversion_factor: null };
    const i = s[1], e = parseFloat(s[2]) || null, h = s.find((r) => Array.isArray(r) && r[0] === "ID"), n = h ? {
      authority: h[1],
      code: this.parseCode(h[2])
    } : null;
    return {
      type: a,
      name: i,
      conversion_factor: e,
      id: n
    };
  }
  static convertAxis(s) {
    const a = s[1] || "Unknown";
    let i;
    const e = a.match(/^\((.)\)$/);
    if (e) {
      const l = e[1].toUpperCase();
      if (l === "E") i = "east";
      else if (l === "N") i = "north";
      else if (l === "U") i = "up";
      else if (s[2]) i = s[2];
      else throw new Error(`Unknown axis abbreviation: ${l}`);
    } else
      i = s[2] || "unknown";
    const h = s.find((l) => Array.isArray(l) && l[0] === "ORDER"), n = h ? parseInt(h[1], 10) : null, r = s.find(
      (l) => Array.isArray(l) && (l[0] === "LENGTHUNIT" || l[0] === "ANGLEUNIT" || l[0] === "SCALEUNIT")
    ), o = this.convertUnit(r);
    return {
      name: a,
      direction: i,
      // Use the valid PROJJSON direction value
      unit: o,
      order: n
    };
  }
  static extractAxes(s) {
    return s.filter((a) => Array.isArray(a) && a[0] === "AXIS").map((a) => this.convertAxis(a)).sort((a, i) => (a.order || 0) - (i.order || 0));
  }
  // A prime meridian without a unit takes the angle unit of its CRS (ISO 19162, 8.2.2).
  // Like PROJ, write the longitude as a number in degrees, or as a value with a unit.
  static convertPrimeMeridianLongitude(s, a) {
    const i = parseFloat(s[2]), e = s.find(
      (n) => Array.isArray(n) && (n[0] === "ANGLEUNIT" || n[0] === "UNIT")
    ) || a, h = this.convertUnit(e, "AngularUnit");
    return !h.conversion_factor || Math.abs(h.conversion_factor / ct(1) - 1) < 1e-9 ? i : { value: i, unit: h };
  }
  static convert(s, a = {}) {
    switch (s[0]) {
      case "PROJCRS":
        a.type = "ProjectedCRS", a.name = s[1];
        const i = s.find(
          (u) => Array.isArray(u) && (u[0] === "BASEGEOGCRS" || u[0] === "BASEGEODCRS")
        );
        a.base_crs = i ? this.convert(i) : null, a.conversion = s.find((u) => Array.isArray(u) && u[0] === "CONVERSION") ? this.convert(s.find((u) => Array.isArray(u) && u[0] === "CONVERSION")) : null;
        const e = s.find((u) => Array.isArray(u) && u[0] === "CS");
        e && (a.coordinate_system = {
          subtype: e[1],
          axis: this.extractAxes(s)
        });
        const h = s.find((u) => Array.isArray(u) && u[0] === "LENGTHUNIT");
        if (h) {
          const u = this.convertUnit(h);
          a.coordinate_system.unit = u;
        }
        a.id = this.getId(s);
        break;
      case "BASEGEOGCRS":
      case "BASEGEODCRS":
      case "GEOGCRS":
      case "GEODCRS":
        a.type = s[0] === "GEODCRS" ? "GeodeticCRS" : "GeographicCRS", a.name = s[1];
        const n = s.find(
          (u) => Array.isArray(u) && (u[0] === "DATUM" || u[0] === "ENSEMBLE")
        );
        if (n) {
          const u = this.convert(n);
          n[0] === "ENSEMBLE" ? a.datum_ensemble = u : a.datum = u;
          const m = s.find((w) => Array.isArray(w) && w[0] === "PRIMEM");
          m && m[1] !== "Greenwich" && (u.prime_meridian = {
            name: m[1],
            longitude: this.convertPrimeMeridianLongitude(
              m,
              s.find((w) => Array.isArray(w) && w[0] === "ANGLEUNIT")
            )
          });
        }
        const r = s.find((u) => Array.isArray(u) && u[0] === "CS");
        a.coordinate_system = {
          subtype: r ? r[1] : "ellipsoidal",
          axis: this.extractAxes(s)
        }, a.id = this.getId(s);
        break;
      case "DATUM":
        a.type = "GeodeticReferenceFrame", a.name = s[1], a.ellipsoid = s.find((u) => Array.isArray(u) && u[0] === "ELLIPSOID") ? this.convert(s.find((u) => Array.isArray(u) && u[0] === "ELLIPSOID")) : null;
        break;
      case "ENSEMBLE":
        a.type = "DatumEnsemble", a.name = s[1], a.members = s.filter((u) => Array.isArray(u) && u[0] === "MEMBER").map((u) => ({
          type: "DatumEnsembleMember",
          name: u[1],
          id: this.getId(u)
          // Extract ID as { authority, code }
        }));
        const o = s.find((u) => Array.isArray(u) && u[0] === "ENSEMBLEACCURACY");
        o && (a.accuracy = parseFloat(o[1]));
        const l = s.find((u) => Array.isArray(u) && u[0] === "ELLIPSOID");
        l && (a.ellipsoid = this.convert(l)), a.id = this.getId(s);
        break;
      case "ELLIPSOID":
        a.type = "Ellipsoid", a.name = s[1], a.semi_major_axis = parseFloat(s[2]), a.inverse_flattening = parseFloat(s[3]);
        const _ = s.find((u) => Array.isArray(u) && u[0] === "LENGTHUNIT");
        _ && this.convert(_, a);
        break;
      case "CONVERSION":
        a.type = "Conversion", a.name = s[1], a.method = s.find((u) => Array.isArray(u) && u[0] === "METHOD") ? this.convert(s.find((u) => Array.isArray(u) && u[0] === "METHOD")) : null, a.parameters = s.filter((u) => Array.isArray(u) && u[0] === "PARAMETER").map((u) => this.convert(u));
        break;
      case "METHOD":
        a.type = "Method", a.name = s[1], a.id = this.getId(s);
        break;
      case "PARAMETER":
        a.type = "Parameter", a.name = s[1], a.value = parseFloat(s[2]), a.unit = this.convertUnit(
          s.find(
            (u) => Array.isArray(u) && (u[0] === "LENGTHUNIT" || u[0] === "ANGLEUNIT" || u[0] === "SCALEUNIT")
          )
        ), a.id = this.getId(s);
        break;
      case "COMPOUNDCRS":
        a.type = "CompoundCRS", a.name = s[1], a.components = s.slice(2).filter((u) => Array.isArray(u) && u[0].endsWith("CRS")).map((u) => this.convert(u)), a.id = this.getId(s);
        break;
      case "BOUNDCRS":
        a.type = "BoundCRS";
        const c = s.find((u) => Array.isArray(u) && u[0] === "SOURCECRS");
        if (c) {
          const u = c.find((m) => Array.isArray(m));
          a.source_crs = u ? this.convert(u) : null;
        }
        const M = s.find((u) => Array.isArray(u) && u[0] === "TARGETCRS");
        if (M) {
          const u = M.find((m) => Array.isArray(m));
          a.target_crs = u ? this.convert(u) : null;
        }
        const f = s.find((u) => Array.isArray(u) && u[0] === "ABRIDGEDTRANSFORMATION");
        f ? a.transformation = this.convert(f) : a.transformation = null;
        break;
      case "ABRIDGEDTRANSFORMATION":
        if (a.type = "Transformation", a.name = s[1], a.method = s.find((u) => Array.isArray(u) && u[0] === "METHOD") ? this.convert(s.find((u) => Array.isArray(u) && u[0] === "METHOD")) : null, a.parameters = s.filter((u) => Array.isArray(u) && (u[0] === "PARAMETER" || u[0] === "PARAMETERFILE")).map((u) => {
          if (u[0] === "PARAMETER")
            return this.convert(u);
          if (u[0] === "PARAMETERFILE")
            return {
              name: u[1],
              value: u[2],
              id: {
                authority: "EPSG",
                code: 8656
              }
            };
        }), a.parameters.length === 7) {
          const u = a.parameters[6];
          u.name === "Scale difference" && !u.unit.conversion_factor && (u.value = Math.round((u.value - 1) * 1e12) / 1e6, u.unit = { type: "ScaleUnit", name: "parts per million", conversion_factor: 1e-6, id: null });
        }
        a.id = this.getId(s);
        break;
      case "AXIS":
        a.coordinate_system || (a.coordinate_system = { type: "unspecified", axis: [] }), a.coordinate_system.axis.push(this.convertAxis(s));
        break;
      case "LENGTHUNIT":
        const d = this.convertUnit(s, "LinearUnit");
        a.coordinate_system && a.coordinate_system.axis && a.coordinate_system.axis.forEach((u) => {
          u.unit || (u.unit = d);
        }), d.conversion_factor && d.conversion_factor !== 1 && a.semi_major_axis && (a.semi_major_axis = {
          value: a.semi_major_axis,
          unit: d
        });
        break;
      default:
        a.keyword = s[0];
        break;
    }
    return a;
  }
}
function Bs(t) {
  t[0] = t[0].toUpperCase();
  for (var s = 1; s < t.length; s++)
    Array.isArray(t[s]) && Bs(t[s]);
}
var ba = {
  GEODETICCRS: "GEODCRS",
  GEOGRAPHICCRS: "GEOGCRS",
  PROJECTEDCRS: "PROJCRS",
  GEODETICDATUM: "DATUM",
  TRF: "DATUM",
  SPHEROID: "ELLIPSOID",
  PRIMEMERIDIAN: "PRIMEM",
  PROJECTION: "METHOD",
  VERTICALCRS: "VERTCRS",
  VERTICALDATUM: "VDATUM",
  VRF: "VDATUM",
  ENGINEERINGCRS: "ENGCRS",
  ENGINEERINGDATUM: "EDATUM",
  PARAMETRICDATUM: "PDATUM",
  TIMEDATUM: "TDATUM",
  TEMPORALQUANTITY: "TIMEUNIT"
};
function Hs(t) {
  t[0] = ba[t[0]] || t[0];
  for (var s = 1; s < t.length; s++)
    Array.isArray(t[s]) && Hs(t[s]);
}
function Aa(t) {
  return Bs(t), Hs(t), Pa.convert(t);
}
function Na(t) {
  const s = t.toUpperCase();
  return s.includes("PROJCRS") || s.includes("GEOGCRS") || s.includes("BOUNDCRS") || s.includes("VERTCRS") || s.includes("LENGTHUNIT") || s.includes("ANGLEUNIT") || s.includes("SCALEUNIT") ? "WKT2" : (s.includes("PROJCS") || s.includes("GEOGCS") || s.includes("LOCAL_CS") || s.includes("VERT_CS") || s.includes("UNIT"), "WKT1");
}
var Pt = 1, Ws = 2, Qs = 3, Dt = 4, Vs = 5, os = -1, Ia = /\s/, Ca = /[A-Za-z]/, Ra = /[A-Za-z84_]/, Kt = /[,\])]/, Ks = /[\d\.Ee\-\+]/;
function V(t) {
  if (typeof t != "string")
    throw new Error("not a string");
  this.text = t.trim(), this.level = 0, this.place = 0, this.root = null, this.stack = [], this.currentObject = null, this.state = Pt;
}
V.prototype.readCharicter = function() {
  var t = this.text[this.place++];
  if (this.state !== Dt)
    for (; Ia.test(t); ) {
      if (this.place >= this.text.length)
        return;
      t = this.text[this.place++];
    }
  switch (this.state) {
    case Pt:
      return this.neutral(t);
    case Ws:
      return this.keyword(t);
    case Dt:
      return this.quoted(t);
    case Vs:
      return this.afterquote(t);
    case Qs:
      return this.number(t);
    case os:
      return;
  }
};
V.prototype.afterquote = function(t) {
  if (t === '"') {
    this.word += '"', this.state = Dt;
    return;
  }
  if (Kt.test(t)) {
    this.word = this.word.trim(), this.afterItem(t);
    return;
  }
  throw new Error(`havn't handled "` + t + '" in afterquote yet, index ' + this.place);
};
V.prototype.afterItem = function(t) {
  if (t === ",") {
    this.word !== null && this.currentObject.push(this.word), this.word = null, this.state = Pt;
    return;
  }
  if (t === "]" || t === ")") {
    this.level--, this.word !== null && (this.currentObject.push(this.word), this.word = null), this.state = Pt, this.currentObject = this.stack.pop(), this.currentObject || (this.state = os);
    return;
  }
};
V.prototype.number = function(t) {
  if (Ks.test(t)) {
    this.word += t;
    return;
  }
  if (Kt.test(t)) {
    this.word = parseFloat(this.word), this.afterItem(t);
    return;
  }
  throw new Error(`havn't handled "` + t + '" in number yet, index ' + this.place);
};
V.prototype.quoted = function(t) {
  if (t === '"') {
    this.state = Vs;
    return;
  }
  this.word += t;
};
V.prototype.keyword = function(t) {
  if (Ra.test(t)) {
    this.word += t;
    return;
  }
  if (t === "[" || t === "(") {
    var s = [];
    s.push(this.word), this.level++, this.root === null ? this.root = s : this.currentObject.push(s), this.stack.push(this.currentObject), this.currentObject = s, this.state = Pt;
    return;
  }
  if (Kt.test(t)) {
    this.afterItem(t);
    return;
  }
  throw new Error(`havn't handled "` + t + '" in keyword yet, index ' + this.place);
};
V.prototype.neutral = function(t) {
  if (Ca.test(t)) {
    this.word = t, this.state = Ws;
    return;
  }
  if (t === '"') {
    this.word = "", this.state = Dt;
    return;
  }
  if (Ks.test(t)) {
    this.word = t, this.state = Qs;
    return;
  }
  if (Kt.test(t)) {
    this.afterItem(t);
    return;
  }
  throw new Error(`havn't handled "` + t + '" in neutral yet, index ' + this.place);
};
V.prototype.output = function() {
  for (; this.place < this.text.length; )
    this.readCharicter();
  if (this.state === os)
    return this.root;
  throw new Error('unable to parse string "' + this.text + '". State is ' + this.state);
};
function Oa(t) {
  var s = new V(t);
  return s.output();
}
function Xt(t, s, a) {
  Array.isArray(s) && (a.unshift(s), s = null);
  var i = s ? {} : t, e = a.reduce(function(h, n) {
    return rt(n, h), h;
  }, i);
  s && (t[s] = e);
}
function rt(t, s) {
  if (!Array.isArray(t)) {
    s[t] = !0;
    return;
  }
  var a = t.shift();
  if (a === "PARAMETER" && (a = t.shift()), t.length === 1) {
    if (Array.isArray(t[0])) {
      s[a] = {}, rt(t[0], s[a]);
      return;
    }
    s[a] = t[0];
    return;
  }
  if (!t.length) {
    s[a] = !0;
    return;
  }
  if (a === "TOWGS84") {
    s[a] = t;
    return;
  }
  if (a === "AXIS") {
    a in s || (s[a] = []), s[a].push(t);
    return;
  }
  Array.isArray(a) || (s[a] = {});
  var i;
  switch (a) {
    case "UNIT":
    case "PRIMEM":
    case "VERT_DATUM":
      s[a] = {
        name: t[0].toLowerCase(),
        convert: t[1]
      }, t.length === 3 && rt(t[2], s[a]);
      return;
    case "SPHEROID":
    case "ELLIPSOID":
      s[a] = {
        name: t[0],
        a: t[1],
        rf: t[2]
      }, t.length === 4 && rt(t[3], s[a]);
      return;
    case "EDATUM":
    case "ENGINEERINGDATUM":
    case "LOCAL_DATUM":
    case "DATUM":
    case "VERT_CS":
    case "VERTCRS":
    case "VERTICALCRS":
      t[0] = ["name", t[0]], Xt(s, a, t);
      return;
    case "COMPD_CS":
    case "COMPOUNDCRS":
    case "FITTED_CS":
    // the followings are the crs defined in
    // https://github.com/proj4js/proj4js/blob/1da4ed0b865d0fcb51c136090569210cdcc9019e/lib/parseCode.js#L11
    case "PROJECTEDCRS":
    case "PROJCRS":
    case "GEOGCS":
    case "GEOCCS":
    case "PROJCS":
    case "LOCAL_CS":
    case "GEODCRS":
    case "GEODETICCRS":
    case "GEODETICDATUM":
    case "ENGCRS":
    case "ENGINEERINGCRS":
      t[0] = ["name", t[0]], Xt(s, a, t), s[a].type = a;
      return;
    default:
      for (i = -1; ++i < t.length; )
        if (!Array.isArray(t[i]))
          return rt(t, s[a]);
      return Xt(s, a, t);
  }
}
function vs(t) {
  let s = { units: null, to_meter: void 0 };
  return typeof t == "string" ? (s.units = t.toLowerCase(), s.units === "metre" && (s.units = "meter"), s.units === "meter" && (s.to_meter = 1)) : t && t.name && (s.units = t.name.toLowerCase(), s.units === "metre" && (s.units = "meter"), s.to_meter = t.conversion_factor), s;
}
function as(t) {
  return typeof t == "object" ? t.value * t.unit.conversion_factor : t;
}
function Ss(t) {
  return typeof t != "object" ? t * Math.PI / 180 : t.unit === "degree" ? t.value * Math.PI / 180 : as(t);
}
const Jt = Math.PI / 648e3, xs = [1, 1, 1, Jt, Jt, Jt, 1e-6];
function ka(t, s) {
  const a = t.unit, i = a && typeof a == "object" ? a.conversion_factor : a === "degree" ? Math.PI / 180 : a === "metre" || a === "unity" ? 1 : null;
  return i && s < xs.length ? t.value * i / xs[s] : t.value;
}
function Ta(t) {
  return t ? t.id && t.id.authority === "EPSG" ? [9607, 1032, 1038].includes(Number(t.id.code)) : /^Coordinate Frame rotation\b/i.test(t.name) : !1;
}
function Gs(t, s) {
  t.ellipsoid.radius ? (s.a = t.ellipsoid.radius, s.rf = 0) : (s.a = as(t.ellipsoid.semi_major_axis), t.ellipsoid.inverse_flattening !== void 0 ? s.rf = t.ellipsoid.inverse_flattening : t.ellipsoid.semi_major_axis !== void 0 && t.ellipsoid.semi_minor_axis !== void 0 && (s.rf = s.a / (s.a - as(t.ellipsoid.semi_minor_axis))));
}
function Xs(t) {
  return t.type === "BoundCRS" ? !!t.source_crs && Xs(t.source_crs) : t.type === "GeodeticCRS" ? !t.coordinate_system || t.coordinate_system.subtype !== "Cartesian" : t.type === "GeographicCRS" || t.type === "ProjectedCRS";
}
function yt(t, s = {}) {
  if (!t || typeof t != "object")
    return t;
  if (t.type === "CompoundCRS") {
    const a = (t.components || []).find(Xs);
    return a ? yt(a, s) : s;
  }
  if (t.type === "BoundCRS") {
    if (yt(t.source_crs, s), t.transformation) {
      if (t.transformation.method && t.transformation.method.name === "NTv2")
        s.nadgrids = t.transformation.parameters[0].value;
      else if (s.datum_params = t.transformation.parameters.map(ka), s.datum_params.length >= 6 && Ta(t.transformation.method))
        for (let a = 3; a < 6; ++a)
          s.datum_params[a] = -s.datum_params[a];
    }
    return s;
  }
  return Object.keys(t).forEach((a) => {
    const i = t[a];
    if (i !== null)
      switch (a) {
        case "name":
          if (s.srsCode)
            break;
          s.name = i, s.srsCode = i;
          break;
        case "type":
          i === "GeographicCRS" ? s.projName = "longlat" : i === "GeodeticCRS" ? t.coordinate_system && t.coordinate_system.subtype === "Cartesian" ? s.projName = "geocent" : s.projName = "longlat" : i === "ProjectedCRS" && t.conversion && t.conversion.method && (s.projName = t.conversion.method.name);
          break;
        case "datum":
        case "datum_ensemble":
          i.ellipsoid && (s.ellps = i.ellipsoid.name, Gs(i, s)), i.prime_meridian && (s.from_greenwich = Ss(i.prime_meridian.longitude));
          break;
        case "ellipsoid":
          s.ellps = i.name, Gs(i, s);
          break;
        case "prime_meridian":
          s.long0 = Ss(i.longitude || 0);
          break;
        case "coordinate_system":
          if (i.axis) {
            const e = {
              east: "e",
              north: "n",
              west: "w",
              south: "s",
              up: "u",
              down: "d",
              geocentricx: "e",
              geocentricy: "n",
              geocentricz: "u"
            }, h = i.axis.map((n) => e[n.direction.toLowerCase()]);
            if (h.every(Boolean) && (s.axis = h.join(""), s.axis.length === 2 && (s.axis += "u")), i.unit) {
              const { units: n, to_meter: r } = vs(i.unit);
              s.units = n, s.to_meter = r;
            } else if (i.axis[0] && i.axis[0].unit) {
              const { units: n, to_meter: r } = vs(i.axis[0].unit);
              s.units = n, s.to_meter = r;
            }
          }
          break;
        case "id":
          i.authority && i.code && (s.title = i.authority + ":" + i.code);
          break;
        case "conversion":
          i.method && i.method.name && (s.projName = i.method.name), i.parameters && i.parameters.forEach((e) => {
            const h = e.name.toLowerCase().replace(/\s+/g, "_"), n = e.value;
            e.unit && e.unit.conversion_factor ? s[h] = n * e.unit.conversion_factor : e.unit === "degree" ? s[h] = n * Math.PI / 180 : s[h] = n;
          });
          break;
        case "unit":
          i.name && (s.units = i.name.toLowerCase(), s.units === "metre" && (s.units = "meter")), i.conversion_factor && (s.to_meter = i.conversion_factor);
          break;
        case "base_crs":
          yt(i, s), s.datumCode = i.id ? i.id.authority + "_" + i.id.code : i.name;
          break;
      }
  }), !s.datumCode && (t.type === "GeographicCRS" || t.type === "GeodeticCRS") && t.id && (s.datumCode = t.id.authority + "_" + t.id.code), s.latitude_of_false_origin !== void 0 && (s.lat0 = s.latitude_of_false_origin), s.longitude_of_false_origin !== void 0 && (s.long0 = s.longitude_of_false_origin), s.latitude_of_standard_parallel !== void 0 && (s.lat0 = s.latitude_of_standard_parallel, s.lat1 = s.latitude_of_standard_parallel), s.latitude_of_1st_standard_parallel !== void 0 && (s.lat1 = s.latitude_of_1st_standard_parallel), s.latitude_of_2nd_standard_parallel !== void 0 && (s.lat2 = s.latitude_of_2nd_standard_parallel), s.latitude_of_projection_centre !== void 0 && (s.lat0 = s.latitude_of_projection_centre), s.longitude_of_projection_centre !== void 0 && (s.longc = s.longitude_of_projection_centre), s.easting_at_false_origin !== void 0 && (s.x0 = s.easting_at_false_origin), s.northing_at_false_origin !== void 0 && (s.y0 = s.northing_at_false_origin), s.latitude_of_natural_origin !== void 0 && (s.lat0 = s.latitude_of_natural_origin), s.longitude_of_natural_origin !== void 0 && (s.long0 = s.longitude_of_natural_origin), s.longitude_of_origin !== void 0 && (s.long0 = s.longitude_of_origin), s.false_easting !== void 0 && (s.x0 = s.false_easting), s.easting_at_projection_centre && (s.x0 = s.easting_at_projection_centre), s.false_northing !== void 0 && (s.y0 = s.false_northing), s.northing_at_projection_centre && (s.y0 = s.northing_at_projection_centre), s.projection_plane_origin_height !== void 0 && (s.h = s.projection_plane_origin_height), s.satellite_height !== void 0 && (s.h = s.satellite_height), s.viewpoint_height !== void 0 && (s.h = s.viewpoint_height), s.standard_parallel_1 !== void 0 && (s.lat1 = s.standard_parallel_1), s.standard_parallel_2 !== void 0 && (s.lat2 = s.standard_parallel_2), s.scale_factor_at_natural_origin !== void 0 && (s.k0 = s.scale_factor_at_natural_origin), s.scale_factor_at_projection_centre !== void 0 && (s.k0 = s.scale_factor_at_projection_centre), s.scale_factor_on_pseudo_standard_parallel !== void 0 && (s.k0 = s.scale_factor_on_pseudo_standard_parallel), s.azimuth !== void 0 && (s.alpha = s.azimuth), s.azimuth_at_projection_centre !== void 0 && (s.alpha = s.azimuth_at_projection_centre), s.angle_from_rectified_to_skew_grid && (s.rectified_grid_angle = s.angle_from_rectified_to_skew_grid), s.long0 === void 0 && s.central_meridian !== void 0 && (s.long0 = s.central_meridian), s.lat0 === void 0 && s.latitude_of_origin !== void 0 && (s.lat0 = s.latitude_of_origin), s.lat0 === void 0 && s.latitude_of_center !== void 0 && (s.lat0 = s.latitude_of_center), s.longc === void 0 && s.longitude_of_center !== void 0 && (s.longc = s.longitude_of_center), s.k0 === void 0 && s.scale_factor !== void 0 && (s.k0 = s.scale_factor), zs(s), s;
}
var ja = [
  "PROJECTEDCRS",
  "PROJCRS",
  "GEOGCS",
  "GEOCCS",
  "PROJCS",
  "LOCAL_CS",
  "GEODCRS",
  "GEODETICCRS",
  "GEODETICDATUM",
  "ENGCRS",
  "ENGINEERINGCRS"
], La = [
  "projName",
  "axis",
  "units",
  "to_meter",
  "datumCode",
  "datum_params",
  "nadgrids",
  "ellps",
  "from_greenwich",
  "a",
  "rf",
  "sphere",
  "k0",
  "x0",
  "y0",
  "long0",
  "longc",
  "lat0",
  "lat1",
  "lat2",
  "lat_ts",
  "alpha",
  "rectified_grid_angle"
];
function qa(t, s) {
  var a = s[0], i = s[1];
  !(a in t) && i in t && (t[a] = t[i], s.length === 3 && (t[a] = s[2](t[a])));
}
function Js(t) {
  for (var s = Object.keys(t), a = 0, i = s.length; a < i; ++a) {
    var e = s[a];
    ja.indexOf(e) !== -1 && Fa(t[e]), typeof t[e] == "object" && Js(t[e]);
  }
}
function Fa(t) {
  if (t.AUTHORITY) {
    var s = Object.keys(t.AUTHORITY)[0];
    s && s in t.AUTHORITY && (t.title = s + ":" + t.AUTHORITY[s]);
  }
  if (t.type === "GEOGCS" ? t.projName = "longlat" : t.type === "LOCAL_CS" ? (t.projName = "identity", t.local = !0) : typeof t.PROJECTION == "object" ? t.projName = Object.keys(t.PROJECTION)[0] : t.projName = t.PROJECTION, t.AXIS) {
    for (var a = "", i = 0, e = t.AXIS.length; i < e; ++i) {
      var h = [t.AXIS[i][0].toLowerCase(), t.AXIS[i][1].toLowerCase()];
      h[0].indexOf("north") !== -1 || (h[0] === "y" || h[0] === "lat") && h[1] === "north" ? a += "n" : h[0].indexOf("south") !== -1 || (h[0] === "y" || h[0] === "lat") && h[1] === "south" ? a += "s" : h[0].indexOf("east") !== -1 || (h[0] === "x" || h[0] === "lon") && h[1] === "east" ? a += "e" : (h[0].indexOf("west") !== -1 || (h[0] === "x" || h[0] === "lon") && h[1] === "west") && (a += "w");
    }
    a.length === 2 && (a += "u"), a.length === 3 && (t.axis = a);
  }
  t.UNIT && (t.units = t.UNIT.name.toLowerCase(), t.units === "metre" && (t.units = "meter"), t.UNIT.convert && (t.type === "GEOGCS" ? t.DATUM && t.DATUM.SPHEROID && (t.to_meter = t.UNIT.convert * t.DATUM.SPHEROID.a) : t.to_meter = t.UNIT.convert));
  var n = t.GEOGCS;
  t.type === "GEOGCS" && (n = t), n && (n.PRIMEM && n.PRIMEM.convert && (t.from_greenwich = ct(n.PRIMEM.convert)), n.DATUM ? t.datumCode = n.DATUM.name.toLowerCase() : t.datumCode = n.name.toLowerCase(), t.datumCode.slice(0, 2) === "d_" && (t.datumCode = t.datumCode.slice(2)), t.datumCode === "new_zealand_1949" && (t.datumCode = "nzgd49"), (t.datumCode === "wgs_1984" || t.datumCode === "world_geodetic_system_1984") && (t.PROJECTION === "Mercator_Auxiliary_Sphere" && (t.sphere = !0), t.datumCode = "wgs84"), t.datumCode === "belge_1972" && (t.datumCode = "rnb72"), n.DATUM && n.DATUM.SPHEROID && (t.ellps = n.DATUM.SPHEROID.name.replace("_19", "").replace(/[Cc]larke\_18/, "clrk"), t.ellps.toLowerCase().slice(0, 13) === "international" && (t.ellps = "intl"), t.a = n.DATUM.SPHEROID.a, t.rf = parseFloat(n.DATUM.SPHEROID.rf)), n.DATUM && n.DATUM.TOWGS84 && (t.datum_params = n.DATUM.TOWGS84), ~t.datumCode.indexOf("osgb_1936") && (t.datumCode = "osgb36"), ~t.datumCode.indexOf("osni_1952") && (t.datumCode = "osni52"), (~t.datumCode.indexOf("tm65") || ~t.datumCode.indexOf("geodetic_datum_of_1965")) && (t.datumCode = "ire65"), t.datumCode === "ch1903+" && (t.datumCode = "ch1903"), ~t.datumCode.indexOf("israel") && (t.datumCode = "isr93")), t.b && !isFinite(t.b) && (t.b = t.a);
  var r = n && n.UNIT && n.UNIT.convert, o = r && Math.abs(r / ct(1) - 1) > 1e-9 ? function(M) {
    return M * r;
  } : ct;
  t.rectified_grid_angle && (t.rectified_grid_angle = o(t.rectified_grid_angle));
  function l(M) {
    var f = t.to_meter || 1;
    return M * f;
  }
  var _ = function(M) {
    return qa(t, M);
  }, c = [
    ["standard_parallel_1", "Standard_Parallel_1"],
    ["standard_parallel_1", "Latitude of 1st standard parallel"],
    ["standard_parallel_2", "Standard_Parallel_2"],
    ["standard_parallel_2", "Latitude of 2nd standard parallel"],
    ["false_easting", "False_Easting"],
    ["false_easting", "False easting"],
    ["false-easting", "Easting at false origin"],
    ["false_northing", "False_Northing"],
    ["false_northing", "False northing"],
    ["false_northing", "Northing at false origin"],
    ["central_meridian", "Central_Meridian"],
    ["central_meridian", "Longitude of natural origin"],
    ["central_meridian", "Longitude of false origin"],
    ["latitude_of_origin", "Latitude_Of_Origin"],
    ["latitude_of_origin", "Central_Parallel"],
    ["latitude_of_origin", "Latitude of natural origin"],
    ["latitude_of_origin", "Latitude of false origin"],
    ["scale_factor", "Scale_Factor"],
    ["k0", "scale_factor"],
    ["latitude_of_center", "Latitude_Of_Center"],
    ["latitude_of_center", "Latitude_of_center"],
    ["lat0", "latitude_of_center", o],
    ["longitude_of_center", "Longitude_Of_Center"],
    ["longitude_of_center", "Longitude_of_center"],
    ["longc", "longitude_of_center", o],
    ["x0", "false_easting", l],
    ["y0", "false_northing", l],
    ["long0", "central_meridian", o],
    ["lat0", "latitude_of_origin", o],
    ["lat1", "standard_parallel_1", o],
    ["lat2", "standard_parallel_2", o],
    ["h", "Height", l],
    ["azimuth", "Azimuth"],
    ["alpha", "azimuth", o],
    ["srsCode", "name"]
  ];
  c.forEach(_), Ds(t.projName) || _(["lat0", "standard_parallel_1", o]), zs(t);
}
function zt(t) {
  if (typeof t == "object")
    return yt(t);
  const s = Na(t);
  var a = Oa(t);
  if (s === "WKT2") {
    const r = Aa(a);
    return yt(r);
  }
  var i = a[0], e = {};
  rt(a, e), Js(e);
  var h = e[i];
  if (i === "COMPD_CS") {
    var n = h.PROJCS || h.GEOGCS;
    n && La.forEach(function(r) {
      r in n && (h[r] = n[r]);
    });
  }
  return h;
}
function O(t) {
  var s = this;
  if (arguments.length === 2) {
    var a = arguments[1];
    typeof a == "string" ? a.charAt(0) === "+" ? O[
      /** @type {string} */
      t
    ] = ss(arguments[1]) : O[
      /** @type {string} */
      t
    ] = zt(arguments[1]) : a && typeof a == "object" && !("projName" in a) ? O[
      /** @type {string} */
      t
    ] = zt(arguments[1]) : (O[
      /** @type {string} */
      t
    ] = a, a || delete O[
      /** @type {string} */
      t
    ]);
  } else if (arguments.length === 1) {
    if (Array.isArray(t))
      return t.map(function(i) {
        return Array.isArray(i) ? O.apply(s, i) : O(i);
      });
    if (typeof t == "string") {
      if (t in O)
        return O[t];
    } else "EPSG" in t ? O["EPSG:" + t.EPSG] = t : "ESRI" in t ? O["ESRI:" + t.ESRI] = t : "IAU2000" in t ? O["IAU2000:" + t.IAU2000] = t : console.log(t);
    return;
  }
}
pa(O);
function Ua(t) {
  return typeof t == "string";
}
function Da(t) {
  return t in O;
}
function za(t) {
  return t.indexOf("+") !== 0 && t.indexOf("[") !== -1 || typeof t == "object" && !("srsCode" in t);
}
var Ps = ["3857", "900913", "3785", "102113"];
function Ba(t) {
  if (t.title)
    return t.title.toLowerCase().indexOf("epsg:") === 0 && Ps.indexOf(t.title.substr(5)) > -1;
  var s = J(t, "authority");
  if (s) {
    var a = J(s, "epsg");
    return a && Ps.indexOf(a) > -1;
  }
}
function Ha(t) {
  var s = J(t, "extension");
  if (s)
    return J(s, "proj4");
}
function Wa(t) {
  return t[0] === "+";
}
function Qa(t) {
  let s;
  if (Ua(t))
    if (Da(t))
      s = O[t];
    else if (za(t)) {
      s = zt(t);
      var a = Ha(s);
      a && (s = ss(a));
    } else Wa(t) && (s = ss(t));
  else "projName" in t ? s = t : s = zt(t);
  return s && Ba(s) ? O["EPSG:3857"] : s;
}
function bs(t, s) {
  t = t || {};
  var a, i;
  if (!s)
    return t;
  for (i in s)
    a = s[i], a !== void 0 && (t[i] = a);
  return t;
}
function Q(t, s, a) {
  var i = t * s;
  return a / Math.sqrt(1 - i * i);
}
function Nt(t) {
  return t < 0 ? -1 : 1;
}
function y(t, s) {
  return s || Math.abs(t) <= C ? t : t - Nt(t) * Gt;
}
function H(t, s, a) {
  var i = t * a, e = 0.5 * t;
  return i = Math.pow((1 - i) / (1 + i), e), Math.tan(0.5 * (g - s)) / i;
}
function bt(t, s) {
  for (var a = 0.5 * t, i, e, h = g - 2 * Math.atan(s), n = 0; n <= 15; n++)
    if (i = t * Math.sin(h), e = g - 2 * Math.atan(s * Math.pow((1 - i) / (1 + i), a)) - h, h += e, Math.abs(e) <= 1e-10)
      return h;
  return -9999;
}
function Va() {
  var t = this.b / this.a;
  this.es = 1 - t * t, "x0" in this || (this.x0 = 0), "y0" in this || (this.y0 = 0), this.long0 = this.long0 || 0, this.e = Math.sqrt(this.es), this.lat_ts ? this.sphere ? this.k0 = Math.cos(this.lat_ts) : this.k0 = Q(this.e, Math.sin(this.lat_ts), Math.cos(this.lat_ts)) : this.k0 || (this.k ? this.k0 = this.k : this.k0 = 1);
}
function Ka(t) {
  var s = t.x, a = t.y;
  if (a * F > 90 && a * F < -90 && s * F > 180 && s * F < -180)
    return null;
  var i, e;
  if (Math.abs(Math.abs(a) - g) <= p)
    return null;
  if (this.sphere)
    i = this.x0 + this.a * this.k0 * y(s - this.long0, this.over), e = this.y0 + this.a * this.k0 * Math.log(Math.tan(P + 0.5 * a));
  else {
    var h = Math.sin(a), n = H(this.e, a, h);
    i = this.x0 + this.a * this.k0 * y(s - this.long0, this.over), e = this.y0 - this.a * this.k0 * Math.log(n);
  }
  return t.x = i, t.y = e, t;
}
function Xa(t) {
  var s = t.x - this.x0, a = t.y - this.y0, i, e;
  if (this.sphere)
    e = g - 2 * Math.atan(Math.exp(-a / (this.a * this.k0)));
  else {
    var h = Math.exp(-a / (this.a * this.k0));
    if (e = bt(this.e, h), e === -9999)
      return null;
  }
  return i = y(this.long0 + s / (this.a * this.k0), this.over), t.x = i, t.y = e, t;
}
var Ja = ["Mercator", "Popular Visualisation Pseudo Mercator", "Mercator_1SP", "Mercator_Auxiliary_Sphere", "Mercator_Variant_A", "merc"];
const Za = {
  init: Va,
  forward: Ka,
  inverse: Xa,
  names: Ja
};
function Ya() {
}
function As(t) {
  return t;
}
var Zs = ["longlat", "identity", "lonlat", "latlon", "latlong"];
const $a = {
  init: Ya,
  forward: As,
  inverse: As,
  names: Zs
};
var ti = [Za, $a], et = {}, wt = [];
function Ys(t, s) {
  var a = wt.length;
  return t.names ? (wt[a] = t, t.names.forEach(function(i) {
    et[i.toLowerCase()] = a;
  }), this) : (console.log(s), !0);
}
function $s(t) {
  return t.replace(/[-\(\)\s]+/g, " ").trim().replace(/ /g, "_");
}
function si(t) {
  if (!t)
    return !1;
  var s = t.toLowerCase();
  if (typeof et[s] < "u" && wt[et[s]] || (s = $s(s), s in et && wt[et[s]]))
    return wt[et[s]];
}
function ai() {
  ti.forEach(Ys);
}
const ii = {
  start: ai,
  add: Ys,
  get: si
};
var ta = {
  MERIT: {
    a: 6378137,
    rf: 298.257,
    ellipseName: "MERIT 1983"
  },
  SGS85: {
    a: 6378136,
    rf: 298.257,
    ellipseName: "Soviet Geodetic System 85"
  },
  GRS80: {
    a: 6378137,
    rf: 298.257222101,
    ellipseName: "GRS 1980(IUGG, 1980)"
  },
  IAU76: {
    a: 6378140,
    rf: 298.257,
    ellipseName: "IAU 1976"
  },
  airy: {
    a: 6377563396e-3,
    b: 635625691e-2,
    ellipseName: "Airy 1830"
  },
  APL4: {
    a: 6378137,
    rf: 298.25,
    ellipseName: "Appl. Physics. 1965"
  },
  NWL9D: {
    a: 6378145,
    rf: 298.25,
    ellipseName: "Naval Weapons Lab., 1965"
  },
  mod_airy: {
    a: 6377340189e-3,
    b: 6356034446e-3,
    ellipseName: "Modified Airy"
  },
  andrae: {
    a: 637710443e-2,
    rf: 300,
    ellipseName: "Andrae 1876 (Den., Iclnd.)"
  },
  aust_SA: {
    a: 6378160,
    rf: 298.25,
    ellipseName: "Australian Natl & S. Amer. 1969"
  },
  GRS67: {
    a: 6378160,
    rf: 298.247167427,
    ellipseName: "GRS 67(IUGG 1967)"
  },
  bessel: {
    a: 6377397155e-3,
    rf: 299.1528128,
    ellipseName: "Bessel 1841"
  },
  bess_nam: {
    a: 6377483865e-3,
    rf: 299.1528128,
    ellipseName: "Bessel 1841 (Namibia)"
  },
  clrk66: {
    a: 63782064e-1,
    b: 63565838e-1,
    ellipseName: "Clarke 1866"
  },
  clrk80: {
    a: 6378249145e-3,
    rf: 293.4663,
    ellipseName: "Clarke 1880 mod."
  },
  clrk80ign: {
    a: 63782492e-1,
    b: 6356515,
    rf: 293.4660213,
    ellipseName: "Clarke 1880 (IGN)"
  },
  clrk58: {
    a: 6378293645208759e-9,
    rf: 294.2606763692654,
    ellipseName: "Clarke 1858"
  },
  CPM: {
    a: 63757387e-1,
    rf: 334.29,
    ellipseName: "Comm. des Poids et Mesures 1799"
  },
  delmbr: {
    a: 6376428,
    rf: 311.5,
    ellipseName: "Delambre 1810 (Belgium)"
  },
  engelis: {
    a: 637813605e-2,
    rf: 298.2566,
    ellipseName: "Engelis 1985"
  },
  evrst30: {
    a: 6377276345e-3,
    rf: 300.8017,
    ellipseName: "Everest 1830"
  },
  evrst48: {
    a: 6377304063e-3,
    rf: 300.8017,
    ellipseName: "Everest 1948"
  },
  evrst56: {
    a: 6377301243e-3,
    rf: 300.8017,
    ellipseName: "Everest 1956"
  },
  evrst69: {
    a: 6377295664e-3,
    rf: 300.8017,
    ellipseName: "Everest 1969"
  },
  evrstSS: {
    a: 6377298556e-3,
    rf: 300.8017,
    ellipseName: "Everest (Sabah & Sarawak)"
  },
  fschr60: {
    a: 6378166,
    rf: 298.3,
    ellipseName: "Fischer (Mercury Datum) 1960"
  },
  fschr60m: {
    a: 6378155,
    rf: 298.3,
    ellipseName: "Fischer 1960"
  },
  fschr68: {
    a: 6378150,
    rf: 298.3,
    ellipseName: "Fischer 1968"
  },
  helmert: {
    a: 6378200,
    rf: 298.3,
    ellipseName: "Helmert 1906"
  },
  hough: {
    a: 6378270,
    rf: 297,
    ellipseName: "Hough"
  },
  intl: {
    a: 6378388,
    rf: 297,
    ellipseName: "International 1909 (Hayford)"
  },
  kaula: {
    a: 6378163,
    rf: 298.24,
    ellipseName: "Kaula 1961"
  },
  lerch: {
    a: 6378139,
    rf: 298.257,
    ellipseName: "Lerch 1979"
  },
  mprts: {
    a: 6397300,
    rf: 191,
    ellipseName: "Maupertius 1738"
  },
  new_intl: {
    a: 63781575e-1,
    b: 63567722e-1,
    ellipseName: "New International 1967"
  },
  plessis: {
    a: 6376523,
    b: 6355863,
    ellipseName: "Plessis 1817 (France)"
  },
  krass: {
    a: 6378245,
    rf: 298.3,
    ellipseName: "Krassovsky, 1942"
  },
  SEasia: {
    a: 6378155,
    b: 63567733205e-4,
    ellipseName: "Southeast Asia"
  },
  walbeck: {
    a: 6376896,
    b: 63558348467e-4,
    ellipseName: "Walbeck"
  },
  WGS60: {
    a: 6378165,
    rf: 298.3,
    ellipseName: "WGS 60"
  },
  WGS66: {
    a: 6378145,
    rf: 298.25,
    ellipseName: "WGS 66"
  },
  WGS7: {
    a: 6378135,
    rf: 298.26,
    ellipseName: "WGS 72"
  },
  WGS84: {
    a: 6378137,
    rf: 298.257223563,
    ellipseName: "WGS 84"
  },
  sphere: {
    a: 6370997,
    b: 6370997,
    ellipseName: "Normal Sphere (r=6370997)"
  }
};
const ei = ta.WGS84;
function hi(t, s, a, i) {
  var e = t * t, h = s * s, n = (e - h) / e, r = 0;
  i ? (t *= 1 - n * (Ea + n * (va + n * Sa)), e = t * t, n = 0) : r = Math.sqrt(n);
  var o = (e - h) / h;
  return {
    es: n,
    e: r,
    ep2: o
  };
}
function ri(t, s, a, i, e) {
  if (!t) {
    var h = J(ta, i);
    h || (h = ei), t = h.a, s = h.b, a = h.rf;
  }
  return a && !s && (s = (1 - 1 / a) * t), (a === 0 || Math.abs(t - s) < p) && (e = !0, s = t), {
    a: t,
    b: s,
    rf: a,
    sphere: e
  };
}
var Lt = {
  wgs84: {
    towgs84: "0,0,0",
    ellipse: "WGS84",
    datumName: "WGS84"
  },
  ch1903: {
    towgs84: "674.374,15.056,405.346",
    ellipse: "bessel",
    datumName: "swiss"
  },
  ggrs87: {
    towgs84: "-199.87,74.79,246.62",
    ellipse: "GRS80",
    datumName: "Greek_Geodetic_Reference_System_1987"
  },
  nad83: {
    towgs84: "0,0,0",
    ellipse: "GRS80",
    datumName: "North_American_Datum_1983"
  },
  nad27: {
    nadgrids: "@conus,@alaska,@ntv2_0.gsb,@ntv1_can.dat",
    ellipse: "clrk66",
    datumName: "North_American_Datum_1927"
  },
  potsdam: {
    towgs84: "598.1,73.7,418.2,0.202,0.045,-2.455,6.7",
    ellipse: "bessel",
    datumName: "Potsdam Rauenberg 1950 DHDN"
  },
  carthage: {
    towgs84: "-263.0,6.0,431.0",
    ellipse: "clrk80ign",
    datumName: "Carthage 1934 Tunisia"
  },
  hermannskogel: {
    towgs84: "577.326,90.129,463.919,5.137,1.474,5.297,2.4232",
    ellipse: "bessel",
    datumName: "Hermannskogel"
  },
  mgi: {
    towgs84: "577.326,90.129,463.919,5.137,1.474,5.297,2.4232",
    ellipse: "bessel",
    datumName: "Militar-Geographische Institut"
  },
  osni52: {
    towgs84: "482.530,-130.596,564.557,-1.042,-0.214,-0.631,8.15",
    ellipse: "airy",
    datumName: "Irish National"
  },
  ire65: {
    towgs84: "482.530,-130.596,564.557,-1.042,-0.214,-0.631,8.15",
    ellipse: "mod_airy",
    datumName: "Ireland 1965"
  },
  rassadiran: {
    towgs84: "-133.63,-157.5,-158.62",
    ellipse: "intl",
    datumName: "Rassadiran"
  },
  nzgd49: {
    towgs84: "59.47,-5.04,187.44,0.47,-0.1,1.024,-4.5993",
    ellipse: "intl",
    datumName: "New Zealand Geodetic Datum 1949"
  },
  osgb36: {
    towgs84: "446.448,-125.157,542.060,0.1502,0.2470,0.8421,-20.4894",
    ellipse: "airy",
    datumName: "Ordnance Survey of Great Britain 1936"
  },
  s_jtsk: {
    towgs84: "589,76,480",
    ellipse: "bessel",
    datumName: "S-JTSK (Ferro)"
  },
  beduaram: {
    towgs84: "-106,-87,188",
    ellipse: "clrk80",
    datumName: "Beduaram"
  },
  gunung_segara: {
    towgs84: "-403,684,41",
    ellipse: "bessel",
    datumName: "Gunung Segara Jakarta"
  },
  rnb72: {
    towgs84: "106.869,-52.2978,103.724,-0.33657,0.456955,-1.84218,1",
    ellipse: "intl",
    datumName: "Reseau National Belge 1972"
  },
  EPSG_5451: {
    towgs84: "6.41,-49.05,-11.28,1.5657,0.5242,6.9718,-5.7649"
  },
  IGNF_LURESG: {
    towgs84: "-192.986,13.673,-39.309,-0.4099,-2.9332,2.6881,0.43"
  },
  EPSG_4614: {
    towgs84: "-119.4248,-303.65872,-11.00061,1.164298,0.174458,1.096259,3.657065"
  },
  EPSG_4615: {
    towgs84: "-494.088,-312.129,279.877,-1.423,-1.013,1.59,-0.748"
  },
  ESRI_37241: {
    towgs84: "-76.822,257.457,-12.817,2.136,-0.033,-2.392,-0.031"
  },
  ESRI_37249: {
    towgs84: "-440.296,58.548,296.265,1.128,10.202,4.559,-0.438"
  },
  ESRI_37245: {
    towgs84: "-511.151,-181.269,139.609,1.05,2.703,1.798,3.071"
  },
  EPSG_4178: {
    towgs84: "24.9,-126.4,-93.2,-0.063,-0.247,-0.041,1.01"
  },
  EPSG_4622: {
    towgs84: "-472.29,-5.63,-304.12,0.4362,-0.8374,0.2563,1.8984"
  },
  EPSG_4625: {
    towgs84: "126.93,547.94,130.41,-2.7867,5.1612,-0.8584,13.8227"
  },
  EPSG_5252: {
    towgs84: "0.023,0.036,-0.068,0.00176,0.00912,-0.01136,0.00439"
  },
  EPSG_4314: {
    towgs84: "597.1,71.4,412.1,0.894,0.068,-1.563,7.58"
  },
  EPSG_4282: {
    towgs84: "-178.3,-316.7,-131.5,5.278,6.077,10.979,19.166"
  },
  EPSG_4231: {
    towgs84: "-83.11,-97.38,-117.22,0.005693,-0.044698,0.044285,0.1218"
  },
  EPSG_4274: {
    towgs84: "-230.994,102.591,25.199,0.633,-0.239,0.9,1.95"
  },
  EPSG_4134: {
    towgs84: "-180.624,-225.516,173.919,-0.81,-1.898,8.336,16.71006"
  },
  EPSG_4254: {
    towgs84: "18.38,192.45,96.82,0.056,-0.142,-0.2,-0.0013"
  },
  EPSG_4159: {
    towgs84: "-194.513,-63.978,-25.759,-3.4027,3.756,-3.352,-0.9175"
  },
  EPSG_4687: {
    towgs84: "0.072,-0.507,-0.245,0.0183,-0.0003,0.007,-0.0093"
  },
  EPSG_4227: {
    towgs84: "-83.58,-397.54,458.78,-17.595,-2.847,4.256,3.225"
  },
  EPSG_4746: {
    towgs84: "599.4,72.4,419.2,-0.062,-0.022,-2.723,6.46"
  },
  EPSG_4745: {
    towgs84: "612.4,77,440.2,-0.054,0.057,-2.797,2.55"
  },
  EPSG_6311: {
    towgs84: "8.846,-4.394,-1.122,-0.00237,-0.146528,0.130428,0.783926"
  },
  EPSG_4289: {
    towgs84: "565.7381,50.4018,465.2904,-0.395026,0.330772,-1.876073,4.07244"
  },
  EPSG_4230: {
    towgs84: "-68.863,-134.888,-111.49,-0.53,-0.14,0.57,-3.4"
  },
  EPSG_4154: {
    towgs84: "-123.02,-158.95,-168.47"
  },
  EPSG_4156: {
    towgs84: "570.8,85.7,462.8,4.998,1.587,5.261,3.56"
  },
  EPSG_4299: {
    towgs84: "482.5,-130.6,564.6,-1.042,-0.214,-0.631,8.15"
  },
  EPSG_4179: {
    towgs84: "33.4,-146.6,-76.3,-0.359,-0.053,0.844,-0.84"
  },
  EPSG_4313: {
    towgs84: "-106.8686,52.2978,-103.7239,0.3366,-0.457,1.8422,-1.2747"
  },
  EPSG_4194: {
    towgs84: "163.511,127.533,-159.789"
  },
  EPSG_4195: {
    towgs84: "105,326,-102.5"
  },
  EPSG_4196: {
    towgs84: "-45,417,-3.5"
  },
  EPSG_4611: {
    towgs84: "-162.619,-276.959,-161.764,0.067753,-2.243648,-1.158828,-1.094246"
  },
  EPSG_4633: {
    towgs84: "137.092,131.66,91.475,-1.9436,-11.5993,-4.3321,-7.4824"
  },
  EPSG_4641: {
    towgs84: "-408.809,366.856,-412.987,1.8842,-0.5308,2.1655,-121.0993"
  },
  EPSG_4643: {
    towgs84: "-480.26,-438.32,-643.429,16.3119,20.1721,-4.0349,-111.7002"
  },
  EPSG_4300: {
    towgs84: "482.5,-130.6,564.6,-1.042,-0.214,-0.631,8.15"
  },
  EPSG_4188: {
    towgs84: "482.5,-130.6,564.6,-1.042,-0.214,-0.631,8.15"
  },
  EPSG_4660: {
    towgs84: "982.6087,552.753,-540.873,6.681627,-31.611492,-19.848161,16.805"
  },
  EPSG_4662: {
    towgs84: "97.295,-263.247,310.882,-1.5999,0.8386,3.1409,13.3259"
  },
  EPSG_3906: {
    towgs84: "577.88891,165.22205,391.18289,4.9145,-0.94729,-13.05098,7.78664"
  },
  EPSG_4307: {
    towgs84: "-209.3622,-87.8162,404.6198,0.0046,3.4784,0.5805,-1.4547"
  },
  EPSG_6892: {
    towgs84: "-76.269,-16.683,68.562,-6.275,10.536,-4.286,-13.686"
  },
  EPSG_4690: {
    towgs84: "221.597,152.441,176.523,2.403,1.3893,0.884,11.4648"
  },
  EPSG_4691: {
    towgs84: "218.769,150.75,176.75,3.5231,2.0037,1.288,10.9817"
  },
  EPSG_4629: {
    towgs84: "72.51,345.411,79.241,-1.5862,-0.8826,-0.5495,1.3653"
  },
  EPSG_4630: {
    towgs84: "165.804,216.213,180.26,-0.6251,-0.4515,-0.0721,7.4111"
  },
  EPSG_4692: {
    towgs84: "217.109,86.452,23.711,0.0183,-0.0003,0.007,-0.0093"
  },
  EPSG_9333: {
    towgs84: "0,0,0,-0.008393,0.000749,-0.010276,0"
  },
  EPSG_9059: {
    towgs84: "0,0,0"
  },
  EPSG_4312: {
    towgs84: "601.705,84.263,485.227,4.7354,1.3145,5.393,-2.3887"
  },
  EPSG_4123: {
    towgs84: "-96.062,-82.428,-121.753,4.801,0.345,-1.376,1.496"
  },
  EPSG_4309: {
    towgs84: "-124.45,183.74,44.64,-0.4384,0.5446,-0.9706,-2.1365"
  },
  ESRI_104106: {
    towgs84: "-283.088,-70.693,117.445,-1.157,0.059,-0.652,-4.058"
  },
  EPSG_4281: {
    towgs84: "-219.247,-73.802,269.529"
  },
  EPSG_4322: {
    towgs84: "0,0,4.5"
  },
  EPSG_4324: {
    towgs84: "0,0,1.9"
  },
  EPSG_4284: {
    towgs84: "43.822,-108.842,-119.585,1.455,-0.761,0.737,0.549"
  },
  EPSG_4277: {
    towgs84: "446.448,-125.157,542.06,0.15,0.247,0.842,-20.489"
  },
  EPSG_4207: {
    towgs84: "-282.1,-72.2,120,-1.529,0.145,-0.89,-4.46"
  },
  EPSG_4688: {
    towgs84: "347.175,1077.618,2623.677,33.9058,-70.6776,9.4013,186.0647"
  },
  EPSG_4689: {
    towgs84: "410.793,54.542,80.501,-2.5596,-2.3517,-0.6594,17.3218"
  },
  EPSG_4720: {
    towgs84: "0,0,4.5"
  },
  EPSG_4273: {
    towgs84: "278.3,93,474.5,7.889,0.05,-6.61,6.21"
  },
  EPSG_4240: {
    towgs84: "204.64,834.74,293.8"
  },
  EPSG_4817: {
    towgs84: "278.3,93,474.5,7.889,0.05,-6.61,6.21"
  },
  ESRI_104131: {
    towgs84: "426.62,142.62,460.09,4.98,4.49,-12.42,-17.1"
  },
  EPSG_4265: {
    towgs84: "-104.1,-49.1,-9.9,0.971,-2.917,0.714,-11.68"
  },
  EPSG_4263: {
    towgs84: "-111.92,-87.85,114.5,1.875,0.202,0.219,0.032"
  },
  EPSG_4298: {
    towgs84: "-689.5937,623.84046,-65.93566,-0.02331,1.17094,-0.80054,5.88536"
  },
  EPSG_4270: {
    towgs84: "-253.4392,-148.452,386.5267,0.15605,0.43,-0.1013,-0.0424"
  },
  EPSG_4229: {
    towgs84: "-121.8,98.1,-10.7"
  },
  EPSG_4220: {
    towgs84: "-55.5,-348,-229.2"
  },
  EPSG_4214: {
    towgs84: "12.646,-155.176,-80.863"
  },
  EPSG_4232: {
    towgs84: "-345,3,223"
  },
  EPSG_4238: {
    towgs84: "-1.977,-13.06,-9.993,0.364,0.254,0.689,-1.037"
  },
  EPSG_4168: {
    towgs84: "-170,33,326"
  },
  EPSG_4131: {
    towgs84: "199,931,318.9"
  },
  EPSG_4152: {
    towgs84: "-0.9102,2.0141,0.5602,0.029039,0.010065,0.010101,0"
  },
  EPSG_5228: {
    towgs84: "572.213,85.334,461.94,4.9732,1.529,5.2484,3.5378"
  },
  EPSG_8351: {
    towgs84: "485.021,169.465,483.839,7.786342,4.397554,4.102655,0"
  },
  EPSG_4683: {
    towgs84: "-127.62,-67.24,-47.04,-3.068,4.903,1.578,-1.06"
  },
  EPSG_4133: {
    towgs84: "0,0,0"
  },
  EPSG_7373: {
    towgs84: "0.819,-0.5762,-1.6446,-0.00378,-0.03317,0.00318,0.0693"
  },
  EPSG_9075: {
    towgs84: "-0.9102,2.0141,0.5602,0.029039,0.010065,0.010101,0"
  },
  EPSG_9072: {
    towgs84: "-0.9102,2.0141,0.5602,0.029039,0.010065,0.010101,0"
  },
  EPSG_9294: {
    towgs84: "1.16835,-1.42001,-2.24431,-0.00822,-0.05508,0.01818,0.23388"
  },
  EPSG_4212: {
    towgs84: "-267.434,173.496,181.814,-13.4704,8.7154,7.3926,14.7492"
  },
  EPSG_4191: {
    towgs84: "-44.183,-0.58,-38.489,2.3867,2.7072,-3.5196,-8.2703"
  },
  EPSG_4237: {
    towgs84: "52.684,-71.194,-13.975,-0.312,-0.1063,-0.3729,1.0191"
  },
  EPSG_4740: {
    towgs84: "-1.08,-0.27,-0.9"
  },
  EPSG_4124: {
    towgs84: "419.3836,99.3335,591.3451,0.850389,1.817277,-7.862238,-0.99496"
  },
  EPSG_5681: {
    towgs84: "584.9636,107.7175,413.8067,1.1155,0.2824,-3.1384,7.9922"
  },
  EPSG_4141: {
    towgs84: "23.772,17.49,17.859,-0.3132,-1.85274,1.67299,-5.4262"
  },
  EPSG_4204: {
    towgs84: "-85.645,-273.077,-79.708,2.289,-1.421,2.532,3.194"
  },
  EPSG_4319: {
    towgs84: "226.702,-193.337,-35.371,-2.229,-4.391,9.238,0.9798"
  },
  EPSG_4200: {
    towgs84: "24.82,-131.21,-82.66"
  },
  EPSG_4130: {
    towgs84: "0,0,0"
  },
  EPSG_4127: {
    towgs84: "-82.875,-57.097,-156.768,-2.158,1.524,-0.982,-0.359"
  },
  EPSG_4149: {
    towgs84: "674.374,15.056,405.346"
  },
  EPSG_4617: {
    towgs84: "-0.991,1.9072,0.5129,0.02579,0.00965,0.01166,0"
  },
  EPSG_4663: {
    towgs84: "-210.502,-66.902,-48.476,2.094,-15.067,-5.817,0.485"
  },
  EPSG_4664: {
    towgs84: "-211.939,137.626,58.3,-0.089,0.251,0.079,0.384"
  },
  EPSG_4665: {
    towgs84: "-105.854,165.589,-38.312,-0.003,-0.026,0.024,-0.048"
  },
  EPSG_4666: {
    towgs84: "631.392,-66.551,481.442,1.09,-4.445,-4.487,-4.43"
  },
  EPSG_4756: {
    towgs84: "-192.873,-39.382,-111.202,-0.00205,-0.0005,0.00335,0.0188"
  },
  EPSG_4723: {
    towgs84: "-179.483,-69.379,-27.584,-7.862,8.163,6.042,-13.925"
  },
  EPSG_4726: {
    towgs84: "8.853,-52.644,180.304,-0.393,-2.323,2.96,-24.081"
  },
  EPSG_4267: {
    towgs84: "-8.0,160.0,176.0"
  },
  EPSG_5365: {
    towgs84: "-0.16959,0.35312,0.51846,0.03385,-0.16325,0.03446,0.03693"
  },
  EPSG_4218: {
    towgs84: "304.5,306.5,-318.1"
  },
  EPSG_4242: {
    towgs84: "-33.722,153.789,94.959,-8.581,-4.478,4.54,8.95"
  },
  EPSG_4216: {
    towgs84: "-292.295,248.758,429.447,4.9971,2.99,6.6906,1.0289"
  },
  ESRI_104105: {
    towgs84: "631.392,-66.551,481.442,1.09,-4.445,-4.487,-4.43"
  },
  ESRI_104129: {
    towgs84: "0,0,0"
  },
  EPSG_4673: {
    towgs84: "174.05,-25.49,112.57"
  },
  EPSG_4202: {
    towgs84: "-124,-60,154"
  },
  EPSG_4203: {
    towgs84: "-117.763,-51.51,139.061,0.292,0.443,0.277,-0.191"
  },
  EPSG_3819: {
    towgs84: "595.48,121.69,515.35,4.115,-2.9383,0.853,-3.408"
  },
  EPSG_8694: {
    towgs84: "-93.799,-132.737,-219.073,-1.844,0.648,-6.37,-0.169"
  },
  EPSG_4145: {
    towgs84: "275.57,676.78,229.6"
  },
  EPSG_4283: {
    towgs84: "0.06155,-0.01087,-0.04019,0.039492,0.032722,0.032898,-0.009994"
  },
  EPSG_4317: {
    towgs84: "2.3287,-147.0425,-92.0802,-0.309248,0.324822,0.497299,5.689063"
  },
  EPSG_4272: {
    towgs84: "59.47,-5.04,187.44,0.47,-0.1,1.024,-4.5993"
  },
  EPSG_4248: {
    towgs84: "-307.7,265.3,-363.5"
  },
  EPSG_5561: {
    towgs84: "24,-121,-76"
  },
  EPSG_5233: {
    towgs84: "-0.293,766.95,87.713,0.195704,1.695068,3.473016,-0.039338"
  },
  ESRI_104130: {
    towgs84: "-86,-98,-119"
  },
  ESRI_104102: {
    towgs84: "682,-203,480"
  },
  ESRI_37207: {
    towgs84: "7,-10,-26"
  },
  EPSG_4675: {
    towgs84: "59.935,118.4,-10.871"
  },
  ESRI_104109: {
    towgs84: "-89.121,-348.182,260.871"
  },
  ESRI_104112: {
    towgs84: "-185.583,-230.096,281.361"
  },
  ESRI_104113: {
    towgs84: "25.1,-275.6,222.6"
  },
  IGNF_WGS72G: {
    towgs84: "0,12,6"
  },
  IGNF_NTFG: {
    towgs84: "-168,-60,320"
  },
  IGNF_EFATE57G: {
    towgs84: "-127,-769,472"
  },
  IGNF_PGP50G: {
    towgs84: "324.8,153.6,172.1"
  },
  IGNF_REUN47G: {
    towgs84: "94,-948,-1262"
  },
  IGNF_CSG67G: {
    towgs84: "-186,230,110"
  },
  IGNF_GUAD48G: {
    towgs84: "-467,-16,-300"
  },
  IGNF_TAHI51G: {
    towgs84: "162,117,154"
  },
  IGNF_TAHAAG: {
    towgs84: "65,342,77"
  },
  IGNF_NUKU72G: {
    towgs84: "84,274,65"
  },
  IGNF_PETRELS72G: {
    towgs84: "365,194,166"
  },
  IGNF_WALL78G: {
    towgs84: "253,-133,-127"
  },
  IGNF_MAYO50G: {
    towgs84: "-382,-59,-262"
  },
  IGNF_TANNAG: {
    towgs84: "-139,-967,436"
  },
  IGNF_IGN72G: {
    towgs84: "-13,-348,292"
  },
  IGNF_ATIGG: {
    towgs84: "1118,23,66"
  },
  IGNF_FANGA84G: {
    towgs84: "150.57,158.33,118.32"
  },
  IGNF_RUSAT84G: {
    towgs84: "202.13,174.6,-15.74"
  },
  IGNF_KAUE70G: {
    towgs84: "126.74,300.1,-75.49"
  },
  IGNF_MOP90G: {
    towgs84: "-10.8,-1.8,12.77"
  },
  IGNF_MHPF67G: {
    towgs84: "338.08,212.58,-296.17"
  },
  IGNF_TAHI79G: {
    towgs84: "160.61,116.05,153.69"
  },
  IGNF_ANAA92G: {
    towgs84: "1.5,3.84,4.81"
  },
  IGNF_MARQUI72G: {
    towgs84: "330.91,-13.92,58.56"
  },
  IGNF_APAT86G: {
    towgs84: "143.6,197.82,74.05"
  },
  IGNF_TUBU69G: {
    towgs84: "237.17,171.61,-77.84"
  },
  IGNF_STPM50G: {
    towgs84: "11.363,424.148,373.13"
  },
  EPSG_4150: {
    towgs84: "674.374,15.056,405.346"
  },
  EPSG_4754: {
    towgs84: "-208.4058,-109.8777,-2.5764"
  },
  ESRI_104101: {
    towgs84: "372.87,149.23,585.29"
  },
  EPSG_4693: {
    towgs84: "0,-0.15,0.68"
  },
  EPSG_6207: {
    towgs84: "293.17,726.18,245.36"
  },
  EPSG_4153: {
    towgs84: "-133.63,-157.5,-158.62"
  },
  EPSG_4132: {
    towgs84: "-241.54,-163.64,396.06"
  },
  EPSG_4221: {
    towgs84: "-154.5,150.7,100.4"
  },
  EPSG_4266: {
    towgs84: "-80.7,-132.5,41.1"
  },
  EPSG_4193: {
    towgs84: "-70.9,-151.8,-41.4"
  },
  EPSG_5340: {
    towgs84: "-0.41,0.46,-0.35"
  },
  EPSG_4246: {
    towgs84: "-294.7,-200.1,525.5"
  },
  EPSG_4318: {
    towgs84: "-3.2,-5.7,2.8"
  },
  EPSG_4121: {
    towgs84: "-199.87,74.79,246.62"
  },
  EPSG_4223: {
    towgs84: "-260.1,5.5,432.2"
  },
  EPSG_4158: {
    towgs84: "-0.465,372.095,171.736"
  },
  EPSG_4285: {
    towgs84: "-128.16,-282.42,21.93"
  },
  EPSG_4613: {
    towgs84: "-404.78,685.68,45.47"
  },
  EPSG_4607: {
    towgs84: "195.671,332.517,274.607"
  },
  EPSG_4475: {
    towgs84: "-381.788,-57.501,-256.673"
  },
  EPSG_4208: {
    towgs84: "-157.84,308.54,-146.6"
  },
  EPSG_4743: {
    towgs84: "70.995,-335.916,262.898"
  },
  EPSG_4710: {
    towgs84: "-323.65,551.39,-491.22"
  },
  EPSG_7881: {
    towgs84: "-0.077,0.079,0.086"
  },
  EPSG_4682: {
    towgs84: "283.729,735.942,261.143"
  },
  EPSG_4739: {
    towgs84: "-156,-271,-189"
  },
  EPSG_4679: {
    towgs84: "-80.01,253.26,291.19"
  },
  EPSG_4750: {
    towgs84: "-56.263,16.136,-22.856"
  },
  EPSG_4644: {
    towgs84: "-10.18,-350.43,291.37"
  },
  EPSG_4695: {
    towgs84: "-103.746,-9.614,-255.95"
  },
  EPSG_4292: {
    towgs84: "-355,21,72"
  },
  EPSG_4302: {
    towgs84: "-61.702,284.488,472.052"
  },
  EPSG_4143: {
    towgs84: "-124.76,53,466.79"
  },
  EPSG_4606: {
    towgs84: "-153,153,307"
  },
  EPSG_4699: {
    towgs84: "-770.1,158.4,-498.2"
  },
  EPSG_4247: {
    towgs84: "-273.5,110.6,-357.9"
  },
  EPSG_4160: {
    towgs84: "8.88,184.86,106.69"
  },
  EPSG_4161: {
    towgs84: "-233.43,6.65,173.64"
  },
  EPSG_9251: {
    towgs84: "-9.5,122.9,138.2"
  },
  EPSG_9253: {
    towgs84: "-78.1,101.6,133.3"
  },
  EPSG_4297: {
    towgs84: "-198.383,-240.517,-107.909"
  },
  EPSG_4269: {
    towgs84: "0,0,0"
  },
  EPSG_4301: {
    towgs84: "-147,506,687"
  },
  EPSG_4618: {
    towgs84: "-59,-11,-52"
  },
  EPSG_4612: {
    towgs84: "0,0,0"
  },
  EPSG_4678: {
    towgs84: "44.585,-131.212,-39.544"
  },
  EPSG_4250: {
    towgs84: "-130,29,364"
  },
  EPSG_4144: {
    towgs84: "214,804,268"
  },
  EPSG_4147: {
    towgs84: "-17.51,-108.32,-62.39"
  },
  EPSG_4259: {
    towgs84: "-254.1,-5.36,-100.29"
  },
  EPSG_4164: {
    towgs84: "-76,-138,67"
  },
  EPSG_4211: {
    towgs84: "-378.873,676.002,-46.255"
  },
  EPSG_4182: {
    towgs84: "-422.651,-172.995,84.02"
  },
  EPSG_4224: {
    towgs84: "-143.87,243.37,-33.52"
  },
  EPSG_4225: {
    towgs84: "-205.57,168.77,-4.12"
  },
  EPSG_5527: {
    towgs84: "-67.35,3.88,-38.22"
  },
  EPSG_4752: {
    towgs84: "98,390,-22"
  },
  EPSG_4310: {
    towgs84: "-30,190,89"
  },
  EPSG_9248: {
    towgs84: "-192.26,65.72,132.08"
  },
  EPSG_4680: {
    towgs84: "124.5,-63.5,-281"
  },
  EPSG_4701: {
    towgs84: "-79.9,-158,-168.9"
  },
  EPSG_4706: {
    towgs84: "-146.21,112.63,4.05"
  },
  EPSG_4805: {
    towgs84: "682,-203,480"
  },
  EPSG_4201: {
    towgs84: "-165,-11,206"
  },
  EPSG_4210: {
    towgs84: "-157,-2,-299"
  },
  EPSG_4183: {
    towgs84: "-104,167,-38"
  },
  EPSG_4139: {
    towgs84: "11,72,-101"
  },
  EPSG_4668: {
    towgs84: "-86,-98,-119"
  },
  EPSG_4717: {
    towgs84: "-2,151,181"
  },
  EPSG_4732: {
    towgs84: "102,52,-38"
  },
  EPSG_4280: {
    towgs84: "-377,681,-50"
  },
  EPSG_4209: {
    towgs84: "-138,-105,-289"
  },
  EPSG_4261: {
    towgs84: "31,146,47"
  },
  EPSG_4658: {
    towgs84: "-73,46,-86"
  },
  EPSG_4721: {
    towgs84: "265.025,384.929,-194.046"
  },
  EPSG_4222: {
    towgs84: "-136,-108,-292"
  },
  EPSG_4601: {
    towgs84: "-255,-15,71"
  },
  EPSG_4602: {
    towgs84: "725,685,536"
  },
  EPSG_4603: {
    towgs84: "72,213.7,93"
  },
  EPSG_4605: {
    towgs84: "9,183,236"
  },
  EPSG_4621: {
    towgs84: "137,248,-430"
  },
  EPSG_4657: {
    towgs84: "-28,199,5"
  },
  EPSG_4316: {
    towgs84: "103.25,-100.4,-307.19"
  },
  EPSG_4642: {
    towgs84: "-13,-348,292"
  },
  EPSG_4698: {
    towgs84: "145,-187,103"
  },
  EPSG_4192: {
    towgs84: "-206.1,-174.7,-87.7"
  },
  EPSG_4311: {
    towgs84: "-265,120,-358"
  },
  EPSG_4135: {
    towgs84: "58,-283,-182"
  },
  ESRI_104138: {
    towgs84: "198,-226,-347"
  },
  EPSG_4245: {
    towgs84: "-11,851,5"
  },
  EPSG_4142: {
    towgs84: "-125,53,467"
  },
  EPSG_4213: {
    towgs84: "-106,-87,188"
  },
  EPSG_4253: {
    towgs84: "-133,-77,-51"
  },
  EPSG_4129: {
    towgs84: "-132,-110,-335"
  },
  EPSG_4713: {
    towgs84: "-77,-128,142"
  },
  EPSG_4239: {
    towgs84: "217,823,299"
  },
  EPSG_4146: {
    towgs84: "295,736,257"
  },
  EPSG_4155: {
    towgs84: "-83,37,124"
  },
  EPSG_4165: {
    towgs84: "-173,253,27"
  },
  EPSG_4672: {
    towgs84: "175,-38,113"
  },
  EPSG_4236: {
    towgs84: "-637,-549,-203"
  },
  EPSG_4251: {
    towgs84: "-90,40,88"
  },
  EPSG_4271: {
    towgs84: "-2,374,172"
  },
  EPSG_4175: {
    towgs84: "-88,4,101"
  },
  EPSG_4716: {
    towgs84: "298,-304,-375"
  },
  EPSG_4315: {
    towgs84: "-23,259,-9"
  },
  EPSG_4744: {
    towgs84: "-242.2,-144.9,370.3"
  },
  EPSG_4244: {
    towgs84: "-97,787,86"
  },
  EPSG_4293: {
    towgs84: "616,97,-251"
  },
  EPSG_4714: {
    towgs84: "-127,-769,472"
  },
  EPSG_4736: {
    towgs84: "260,12,-147"
  },
  EPSG_6883: {
    towgs84: "-235,-110,393"
  },
  EPSG_6894: {
    towgs84: "-63,176,185"
  },
  EPSG_4205: {
    towgs84: "-43,-163,45"
  },
  EPSG_4256: {
    towgs84: "41,-220,-134"
  },
  EPSG_4262: {
    towgs84: "639,405,60"
  },
  EPSG_4604: {
    towgs84: "174,359,365"
  },
  EPSG_4169: {
    towgs84: "-115,118,426"
  },
  EPSG_4620: {
    towgs84: "-106,-129,165"
  },
  EPSG_4184: {
    towgs84: "-203,141,53"
  },
  EPSG_4616: {
    towgs84: "-289,-124,60"
  },
  EPSG_9403: {
    towgs84: "-307,-92,127"
  },
  EPSG_4684: {
    towgs84: "-133,-321,50"
  },
  EPSG_4708: {
    towgs84: "-491,-22,435"
  },
  EPSG_4707: {
    towgs84: "114,-116,-333"
  },
  EPSG_4709: {
    towgs84: "145,75,-272"
  },
  EPSG_4712: {
    towgs84: "-205,107,53"
  },
  EPSG_4711: {
    towgs84: "124,-234,-25"
  },
  EPSG_4718: {
    towgs84: "230,-199,-752"
  },
  EPSG_4719: {
    towgs84: "211,147,111"
  },
  EPSG_4724: {
    towgs84: "208,-435,-229"
  },
  EPSG_4725: {
    towgs84: "189,-79,-202"
  },
  EPSG_4735: {
    towgs84: "647,1777,-1124"
  },
  EPSG_4722: {
    towgs84: "-794,119,-298"
  },
  EPSG_4728: {
    towgs84: "-307,-92,127"
  },
  EPSG_4734: {
    towgs84: "-632,438,-609"
  },
  EPSG_4727: {
    towgs84: "912,-58,1227"
  },
  EPSG_4729: {
    towgs84: "185,165,42"
  },
  EPSG_4730: {
    towgs84: "170,42,84"
  },
  EPSG_4733: {
    towgs84: "276,-57,149"
  },
  ESRI_37218: {
    towgs84: "230,-199,-752"
  },
  ESRI_37240: {
    towgs84: "-7,215,225"
  },
  ESRI_37221: {
    towgs84: "252,-209,-751"
  },
  ESRI_4305: {
    towgs84: "-123,-206,219"
  },
  ESRI_104139: {
    towgs84: "-73,-247,227"
  },
  EPSG_4748: {
    towgs84: "51,391,-36"
  },
  EPSG_4219: {
    towgs84: "-384,664,-48"
  },
  EPSG_4255: {
    towgs84: "-333,-222,114"
  },
  EPSG_4257: {
    towgs84: "-587.8,519.75,145.76"
  },
  EPSG_4646: {
    towgs84: "-963,510,-359"
  },
  EPSG_6881: {
    towgs84: "-24,-203,268"
  },
  EPSG_6882: {
    towgs84: "-183,-15,273"
  },
  EPSG_4715: {
    towgs84: "-104,-129,239"
  },
  IGNF_RGF93GDD: {
    towgs84: "0,0,0"
  },
  IGNF_RGM04GDD: {
    towgs84: "0,0,0"
  },
  IGNF_RGSPM06GDD: {
    towgs84: "0,0,0"
  },
  IGNF_RGTAAF07GDD: {
    towgs84: "0,0,0"
  },
  IGNF_RGFG95GDD: {
    towgs84: "0,0,0"
  },
  IGNF_RGNCG: {
    towgs84: "0,0,0"
  },
  IGNF_RGPFGDD: {
    towgs84: "0,0,0"
  },
  IGNF_ETRS89G: {
    towgs84: "0,0,0"
  },
  IGNF_RGR92GDD: {
    towgs84: "0,0,0"
  },
  EPSG_4173: {
    towgs84: "0,0,0"
  },
  EPSG_4180: {
    towgs84: "0,0,0"
  },
  EPSG_4619: {
    towgs84: "0,0,0"
  },
  EPSG_4667: {
    towgs84: "0,0,0"
  },
  EPSG_4075: {
    towgs84: "0,0,0"
  },
  EPSG_6706: {
    towgs84: "0,0,0"
  },
  EPSG_7798: {
    towgs84: "0,0,0"
  },
  EPSG_4661: {
    towgs84: "0,0,0"
  },
  EPSG_4669: {
    towgs84: "0,0,0"
  },
  EPSG_8685: {
    towgs84: "0,0,0"
  },
  EPSG_4151: {
    towgs84: "0,0,0"
  },
  EPSG_9702: {
    towgs84: "0,0,0"
  },
  EPSG_4758: {
    towgs84: "0,0,0"
  },
  EPSG_4761: {
    towgs84: "0,0,0"
  },
  EPSG_4765: {
    towgs84: "0,0,0"
  },
  EPSG_8997: {
    towgs84: "0,0,0"
  },
  EPSG_4023: {
    towgs84: "0,0,0"
  },
  EPSG_4670: {
    towgs84: "0,0,0"
  },
  EPSG_4694: {
    towgs84: "0,0,0"
  },
  EPSG_4148: {
    towgs84: "0,0,0"
  },
  EPSG_4163: {
    towgs84: "0,0,0"
  },
  EPSG_4167: {
    towgs84: "0,0,0"
  },
  EPSG_4189: {
    towgs84: "0,0,0"
  },
  EPSG_4190: {
    towgs84: "0,0,0"
  },
  EPSG_4176: {
    towgs84: "0,0,0"
  },
  EPSG_4659: {
    towgs84: "0,0,0"
  },
  EPSG_3824: {
    towgs84: "0,0,0"
  },
  EPSG_3889: {
    towgs84: "0,0,0"
  },
  EPSG_4046: {
    towgs84: "0,0,0"
  },
  EPSG_4081: {
    towgs84: "0,0,0"
  },
  EPSG_4558: {
    towgs84: "0,0,0"
  },
  EPSG_4483: {
    towgs84: "0,0,0"
  },
  EPSG_5013: {
    towgs84: "0,0,0"
  },
  EPSG_5264: {
    towgs84: "0,0,0"
  },
  EPSG_5324: {
    towgs84: "0,0,0"
  },
  EPSG_5354: {
    towgs84: "0,0,0"
  },
  EPSG_5371: {
    towgs84: "0,0,0"
  },
  EPSG_5373: {
    towgs84: "0,0,0"
  },
  EPSG_5381: {
    towgs84: "0,0,0"
  },
  EPSG_5393: {
    towgs84: "0,0,0"
  },
  EPSG_5489: {
    towgs84: "0,0,0"
  },
  EPSG_5593: {
    towgs84: "0,0,0"
  },
  EPSG_6135: {
    towgs84: "0,0,0"
  },
  EPSG_6365: {
    towgs84: "0,0,0"
  },
  EPSG_5246: {
    towgs84: "0,0,0"
  },
  EPSG_7886: {
    towgs84: "0,0,0"
  },
  EPSG_8431: {
    towgs84: "0,0,0"
  },
  EPSG_8427: {
    towgs84: "0,0,0"
  },
  EPSG_8699: {
    towgs84: "0,0,0"
  },
  EPSG_8818: {
    towgs84: "0,0,0"
  },
  EPSG_4757: {
    towgs84: "0,0,0"
  },
  EPSG_9140: {
    towgs84: "0,0,0"
  },
  EPSG_8086: {
    towgs84: "0,0,0"
  },
  EPSG_4686: {
    towgs84: "0,0,0"
  },
  EPSG_4737: {
    towgs84: "0,0,0"
  },
  EPSG_4702: {
    towgs84: "0,0,0"
  },
  EPSG_4747: {
    towgs84: "0,0,0"
  },
  EPSG_4749: {
    towgs84: "0,0,0"
  },
  EPSG_4674: {
    towgs84: "0,0,0"
  },
  EPSG_4755: {
    towgs84: "0,0,0"
  },
  EPSG_4759: {
    towgs84: "0,0,0"
  },
  EPSG_4762: {
    towgs84: "0,0,0"
  },
  EPSG_4763: {
    towgs84: "0,0,0"
  },
  EPSG_4764: {
    towgs84: "0,0,0"
  },
  EPSG_4166: {
    towgs84: "0,0,0"
  },
  EPSG_4170: {
    towgs84: "0,0,0"
  },
  EPSG_5546: {
    towgs84: "0,0,0"
  },
  EPSG_7844: {
    towgs84: "0,0,0"
  },
  EPSG_4818: {
    towgs84: "589,76,480"
  },
  EPSG_10328: {
    towgs84: "0,0,0"
  },
  EPSG_9782: {
    towgs84: "0,0,0"
  },
  EPSG_9777: {
    towgs84: "0,0,0"
  },
  EPSG_10690: {
    towgs84: "0,0,0"
  },
  EPSG_10639: {
    towgs84: "0,0,0"
  },
  EPSG_10739: {
    towgs84: "0,0,0"
  },
  EPSG_7686: {
    towgs84: "0,0,0"
  },
  EPSG_8900: {
    towgs84: "0,0,0"
  },
  EPSG_5886: {
    towgs84: "0,0,0"
  },
  EPSG_7683: {
    towgs84: "0,0,0"
  },
  EPSG_6668: {
    towgs84: "0,0,0"
  },
  EPSG_20046: {
    towgs84: "0,0,0"
  },
  EPSG_10299: {
    towgs84: "0,0,0"
  },
  EPSG_10310: {
    towgs84: "0,0,0"
  },
  EPSG_10475: {
    towgs84: "0,0,0"
  },
  EPSG_4742: {
    towgs84: "0,0,0"
  },
  EPSG_10671: {
    towgs84: "0,0,0"
  },
  EPSG_10762: {
    towgs84: "0,0,0"
  },
  EPSG_10725: {
    towgs84: "0,0,0"
  },
  EPSG_10791: {
    towgs84: "0,0,0"
  },
  EPSG_10800: {
    towgs84: "0,0,0"
  },
  EPSG_10305: {
    towgs84: "0,0,0"
  },
  EPSG_10941: {
    towgs84: "0,0,0"
  },
  EPSG_10968: {
    towgs84: "0,0,0"
  },
  EPSG_10875: {
    towgs84: "0,0,0"
  },
  EPSG_6318: {
    towgs84: "0,0,0"
  },
  EPSG_10910: {
    towgs84: "0,0,0"
  }
};
for (var ni in Lt) {
  var Zt = Lt[ni];
  Zt.datumName && (Lt[Zt.datumName] = Zt);
}
function oi(t, s, a, i, e, h, n) {
  var r = {};
  return r.datum_type = ts, s && (r.datum_type = ya, r.datum_params = s.map(parseFloat), (r.datum_params[0] !== 0 || r.datum_params[1] !== 0 || r.datum_params[2] !== 0) && (r.datum_type = tt), r.datum_params.length > 3 && (r.datum_params[3] !== 0 || r.datum_params[4] !== 0 || r.datum_params[5] !== 0 || r.datum_params[6] !== 0) && (r.datum_type = st, r.datum_params[3] *= pt, r.datum_params[4] *= pt, r.datum_params[5] *= pt, r.datum_params[6] = r.datum_params[6] / 1e6 + 1)), n && (r.datum_type = lt, r.grids = n), r.a = a, r.b = i, r.es = e, r.ep2 = h, r;
}
var ls = {};
function li(t, s, a) {
  return s instanceof ArrayBuffer ? ci(t, s, a) : { ready: ui(t, s) };
}
function ci(t, s, a) {
  var i = !0;
  a !== void 0 && a.includeErrorFields === !1 && (i = !1);
  var e = new DataView(s), h = di(e), n = fi(e, h), r = gi(e, n, h, i), o = { header: n, subgrids: r };
  return ls[t] = o, o;
}
async function ui(t, s) {
  for (var a = [], i = await s.getImageCount(), e = i - 1; e >= 0; e--) {
    var h = await s.getImage(e), n = await h.readRasters(), r = n, o = [h.getWidth(), h.getHeight()], l = h.getBoundingBox().map(Ns), _ = typeof h.fileDirectory.getValue == "function" ? h.fileDirectory.getValue("ModelPixelScale") : (
      /** @type {any} */
      h.fileDirectory.ModelPixelScale
    ), c = [_[0], _[1]].map(Ns), M = l[0] + (o[0] - 1) * c[0], f = l[3] - (o[1] - 1) * c[1], d = r[0], u = r[1], m = [];
    for (let v = o[1] - 1; v >= 0; v--)
      for (let S = o[0] - 1; S >= 0; S--) {
        var w = v * o[0] + S;
        m.push([-X(u[w]), X(d[w])]);
      }
    a.push({
      del: c,
      lim: o,
      ll: [-M, f],
      cvs: m
    });
  }
  var E = {
    header: {
      nSubgrids: i
    },
    subgrids: a
  };
  return ls[t] = E, E;
}
function _i(t) {
  if (t === void 0)
    return null;
  var s = t.split(",");
  return s.map(Mi);
}
function Mi(t) {
  if (t.length === 0)
    return null;
  var s = t[0] === "@";
  return s && (t = t.slice(1)), t === "null" ? { name: "null", mandatory: !s, grid: null, isNull: !0 } : {
    name: t,
    mandatory: !s,
    grid: ls[t] || null,
    isNull: !1
  };
}
function Ns(t) {
  return t * Math.PI / 180;
}
function X(t) {
  return t / 3600 * Math.PI / 180;
}
function di(t) {
  var s = t.getInt32(8, !1);
  return s === 11 ? !1 : (s = t.getInt32(8, !0), s !== 11 && console.warn("Failed to detect nadgrid endian-ness, defaulting to little-endian"), !0);
}
function fi(t, s) {
  return {
    nFields: t.getInt32(8, s),
    nSubgridFields: t.getInt32(24, s),
    nSubgrids: t.getInt32(40, s),
    shiftType: is(t, 56, 64).trim(),
    fromSemiMajorAxis: t.getFloat64(120, s),
    fromSemiMinorAxis: t.getFloat64(136, s),
    toSemiMajorAxis: t.getFloat64(152, s),
    toSemiMinorAxis: t.getFloat64(168, s)
  };
}
function is(t, s, a) {
  return String.fromCharCode.apply(null, new Uint8Array(t.buffer.slice(s, a)));
}
function gi(t, s, a, i) {
  for (var e = 176, h = [], n = 0; n < s.nSubgrids; n++) {
    var r = pi(t, e, a), o = yi(t, e, r, a, i), l = Math.round(
      1 + (r.upperLongitude - r.lowerLongitude) / r.longitudeInterval
    ), _ = Math.round(
      1 + (r.upperLatitude - r.lowerLatitude) / r.latitudeInterval
    );
    h.push({
      ll: [X(r.lowerLongitude), X(r.lowerLatitude)],
      del: [X(r.longitudeInterval), X(r.latitudeInterval)],
      lim: [l, _],
      count: r.gridNodeCount,
      cvs: mi(o)
    });
    var c = 16;
    i === !1 && (c = 8), e += 176 + r.gridNodeCount * c;
  }
  return h;
}
function mi(t) {
  return t.map(function(s) {
    return [X(s.longitudeShift), X(s.latitudeShift)];
  });
}
function pi(t, s, a) {
  return {
    name: is(t, s + 8, s + 16).trim(),
    parent: is(t, s + 24, s + 24 + 8).trim(),
    lowerLatitude: t.getFloat64(s + 72, a),
    upperLatitude: t.getFloat64(s + 88, a),
    lowerLongitude: t.getFloat64(s + 104, a),
    upperLongitude: t.getFloat64(s + 120, a),
    latitudeInterval: t.getFloat64(s + 136, a),
    longitudeInterval: t.getFloat64(s + 152, a),
    gridNodeCount: t.getInt32(s + 168, a)
  };
}
function yi(t, s, a, i, e) {
  var h = s + 176, n = 16;
  e === !1 && (n = 8);
  for (var r = [], o = 0; o < a.gridNodeCount; o++) {
    var l = {
      latitudeShift: t.getFloat32(h + o * n, i),
      longitudeShift: t.getFloat32(h + o * n + 4, i)
    };
    e !== !1 && (l.latitudeAccuracy = t.getFloat32(h + o * n + 8, i), l.longitudeAccuracy = t.getFloat32(h + o * n + 12, i)), r.push(l);
  }
  return r;
}
function B(t, s) {
  if (!(this instanceof B))
    return new B(t);
  this.forward = null, this.inverse = null, this.init = null, this.name, this.axis, this.names = null, this.title, s = s || function(l) {
    if (l)
      throw l;
  };
  var a = Qa(t);
  if (typeof a != "object") {
    s("Could not parse to valid json: " + t);
    return;
  }
  var i = B.projections.get(a.projName);
  if (!i) {
    s("Could not get projection name from: " + t);
    return;
  }
  if (a.datumCode && a.datumCode !== "none") {
    var e = J(Lt, a.datumCode);
    e && (a.datum_params = a.datum_params || (e.towgs84 ? e.towgs84.split(",") : null), a.ellps = e.ellipse, a.datumName = e.datumName ? e.datumName : a.datumCode);
  }
  a.axis = a.axis || "enu", a.ellps = a.ellps || "wgs84", a.lat1 = a.lat1 || a.lat0;
  var h = ri(a.a, a.b, a.rf, a.ellps, a.sphere), n = hi(h.a, h.b, h.rf, a.R_A), r = _i(a.nadgrids), o = a.datum || oi(
    a.datumCode,
    a.datum_params,
    h.a,
    h.b,
    n.es,
    n.ep2,
    r
  );
  bs(this, a), bs(this, i), this.a = h.a, this.b = h.b, this.rf = h.rf, this.sphere = h.sphere, this.es = n.es, this.e = n.e, this.ep2 = n.ep2, this.datum = o, "init" in this && typeof this.init == "function" && this.init(), this.k0 || (this.k0 = 1), s(null, this);
}
B.projections = ii;
B.projections.start();
function wi(t, s) {
  return t.datum_type !== s.datum_type || t.a !== s.a || Math.abs(t.es - s.es) > 5e-11 ? !1 : t.datum_type === tt ? t.datum_params[0] === s.datum_params[0] && t.datum_params[1] === s.datum_params[1] && t.datum_params[2] === s.datum_params[2] : t.datum_type === st ? t.datum_params[0] === s.datum_params[0] && t.datum_params[1] === s.datum_params[1] && t.datum_params[2] === s.datum_params[2] && t.datum_params[3] === s.datum_params[3] && t.datum_params[4] === s.datum_params[4] && t.datum_params[5] === s.datum_params[5] && t.datum_params[6] === s.datum_params[6] : !0;
}
function sa(t, s, a) {
  var i = t.x, e = t.y, h = t.z ? t.z : 0, n, r, o, l;
  if (e < -g && e > -1.001 * g)
    e = -g;
  else if (e > g && e < 1.001 * g)
    e = g;
  else {
    if (e < -g)
      return { x: -1 / 0, y: -1 / 0, z: t.z };
    if (e > g)
      return { x: 1 / 0, y: 1 / 0, z: t.z };
  }
  return i > Math.PI && (i -= 2 * Math.PI), r = Math.sin(e), l = Math.cos(e), o = r * r, n = a / Math.sqrt(1 - s * o), {
    x: (n + h) * l * Math.cos(i),
    y: (n + h) * l * Math.sin(i),
    z: (n * (1 - s) + h) * r
  };
}
function aa(t, s, a, i) {
  var e = 1e-12, h = e * e, n = 30, r, o, l, _, c, M, f, d, u, m, w, E, v, S = t.x, x = t.y, G = t.z ? t.z : 0, A, k, R;
  if (r = Math.sqrt(S * S + x * x), o = Math.sqrt(S * S + x * x + G * G), r / a < e) {
    if (A = 0, o / a < e)
      return k = g, R = -i, {
        x: t.x,
        y: t.y,
        z: t.z
      };
  } else
    A = Math.atan2(x, S);
  l = G / o, _ = r / o, c = 1 / Math.sqrt(1 - s * (2 - s) * _ * _), d = _ * (1 - s) * c, u = l * c, v = 0;
  do
    v++, f = a / Math.sqrt(1 - s * u * u), R = r * d + G * u - f * (1 - s * u * u), M = s * f / (f + R), c = 1 / Math.sqrt(1 - M * (2 - M) * _ * _), m = _ * (1 - M) * c, w = l * c, E = w * d - m * u, d = m, u = w;
  while (E * E > h && v < n);
  return k = Math.atan(w / Math.abs(m)), {
    x: A,
    y: k,
    z: R
  };
}
function Ei(t, s, a) {
  if (s === tt)
    return {
      x: t.x + a[0],
      y: t.y + a[1],
      z: t.z + a[2]
    };
  if (s === st) {
    var i = a[0], e = a[1], h = a[2], n = a[3], r = a[4], o = a[5], l = a[6];
    return {
      x: l * (t.x - o * t.y + r * t.z) + i,
      y: l * (o * t.x + t.y - n * t.z) + e,
      z: l * (-r * t.x + n * t.y + t.z) + h
    };
  }
}
function vi(t, s, a) {
  if (s === tt)
    return {
      x: t.x - a[0],
      y: t.y - a[1],
      z: t.z - a[2]
    };
  if (s === st) {
    var i = a[0], e = a[1], h = a[2], n = a[3], r = a[4], o = a[5], l = a[6], _ = (t.x - i) / l, c = (t.y - e) / l, M = (t.z - h) / l;
    return {
      x: _ + o * c - r * M,
      y: -o * _ + c + n * M,
      z: r * _ - n * c + M
    };
  }
}
function kt(t) {
  return t === tt || t === st;
}
function Si(t, s, a) {
  if (wi(t, s) || t.datum_type === ts || s.datum_type === ts)
    return a;
  var i = t.a, e = t.es;
  if (t.datum_type === lt) {
    var h = Is(t, !1, a);
    if (h !== 0)
      return;
    i = ys, e = ws;
  }
  var n = s.a, r = s.b, o = s.es;
  if (s.datum_type === lt && (n = ys, r = wa, o = ws), e === o && i === n && !kt(t.datum_type) && !kt(s.datum_type))
    return a;
  if (a = sa(a, e, i), kt(t.datum_type) && (a = Ei(a, t.datum_type, t.datum_params)), kt(s.datum_type) && (a = vi(a, s.datum_type, s.datum_params)), a = aa(a, o, n, r), s.datum_type === lt) {
    var l = Is(s, !0, a);
    if (l !== 0)
      return;
  }
  return a;
}
function Is(t, s, a) {
  if (t.grids === null || t.grids.length === 0)
    return console.log("Grid shift grids not found"), -1;
  var i = { x: -a.x, y: a.y }, e = { x: Number.NaN, y: Number.NaN }, h = [];
  t:
    for (var n = 0; n < t.grids.length; n++) {
      var r = t.grids[n];
      if (h.push(r.name), r.isNull) {
        e = i;
        break;
      }
      if (r.grid === null) {
        if (r.mandatory)
          return console.log("Unable to find mandatory grid '" + r.name + "'"), -1;
        continue;
      }
      for (var o = r.grid.subgrids, l = 0, _ = o.length; l < _; l++) {
        var c = o[l], M = (Math.abs(c.del[1]) + Math.abs(c.del[0])) / 1e4, f = c.ll[0] - M, d = c.ll[1] - M, u = c.ll[0] + (c.lim[0] - 1) * c.del[0] + M, m = c.ll[1] + (c.lim[1] - 1) * c.del[1] + M;
        if (!(d > i.y || f > i.x || m < i.y || u < i.x) && (e = xi(i, s, c), !isNaN(e.x)))
          break t;
      }
    }
  return isNaN(e.x) ? (console.log("Failed to find a grid shift table for location '" + -i.x * F + " " + i.y * F + " tried: '" + h + "'"), -1) : (a.x = -e.x, a.y = e.y, 0);
}
function xi(t, s, a) {
  var i = { x: Number.NaN, y: Number.NaN };
  if (isNaN(t.x))
    return i;
  var e = { x: t.x, y: t.y };
  e.x -= a.ll[0], e.y -= a.ll[1], e.x = y(e.x - Math.PI) + Math.PI;
  var h = Cs(e, a);
  if (s) {
    if (isNaN(h.x))
      return i;
    h.x = e.x - h.x, h.y = e.y - h.y;
    var n = 9, r = 1e-12, o, l;
    do {
      if (l = Cs(h, a), isNaN(l.x)) {
        console.log("Inverse grid shift iteration failed, presumably at grid edge.  Using first approximation.");
        break;
      }
      o = { x: e.x - (l.x + h.x), y: e.y - (l.y + h.y) }, h.x += o.x, h.y += o.y;
    } while (n-- && Math.abs(o.x) > r && Math.abs(o.y) > r);
    if (n < 0)
      return console.log("Inverse grid shift iterator failed to converge."), i;
    i.x = y(h.x + a.ll[0]), i.y = h.y + a.ll[1];
  } else
    isNaN(h.x) || (i.x = t.x + h.x, i.y = t.y + h.y);
  return i;
}
function Cs(t, s) {
  var a = { x: t.x / s.del[0], y: t.y / s.del[1] }, i = { x: Math.floor(a.x), y: Math.floor(a.y) }, e = { x: a.x - 1 * i.x, y: a.y - 1 * i.y }, h = { x: Number.NaN, y: Number.NaN }, n;
  if (i.x < 0 || i.x >= s.lim[0] || i.y < 0 || i.y >= s.lim[1])
    return h;
  n = i.y * s.lim[0] + i.x;
  var r = { x: s.cvs[n][0], y: s.cvs[n][1] };
  n++;
  var o = { x: s.cvs[n][0], y: s.cvs[n][1] };
  n += s.lim[0];
  var l = { x: s.cvs[n][0], y: s.cvs[n][1] };
  n--;
  var _ = { x: s.cvs[n][0], y: s.cvs[n][1] }, c = e.x * e.y, M = e.x * (1 - e.y), f = (1 - e.x) * (1 - e.y), d = (1 - e.x) * e.y;
  return h.x = f * r.x + M * o.x + d * _.x + c * l.x, h.y = f * r.y + M * o.y + d * _.y + c * l.y, h;
}
var $ = ["x", "y", "z"];
function Gi(t, s) {
  const a = {};
  for (let i = 0, e = t.axis.length; i < e; i++) {
    if (i === 2 && s.z === void 0)
      continue;
    let h = s[$[i]];
    switch (t.axis[i]) {
      case "e":
        a.x = h;
        break;
      case "w":
        a.x = -h;
        break;
      case "n":
        a.y = h;
        break;
      case "s":
        a.y = -h;
        break;
      case "u":
        a.z = h;
        break;
      case "d":
        a.z = -h;
        break;
      default:
        return null;
    }
  }
  return a;
}
function Pi(t, s) {
  const a = (
    /** @type {import("./core").InterfaceCoordinates} */
    {}
  );
  for (let i = 0, e = t.axis.length; i < e; i++)
    if (!(i === 2 && s.z === void 0))
      switch (t.axis[i]) {
        case "e":
          a[$[i]] = s.x;
          break;
        case "w":
          a[$[i]] = -s.x;
          break;
        case "n":
          a[$[i]] = s.y;
          break;
        case "s":
          a[$[i]] = -s.y;
          break;
        case "u":
          a[$[i]] = s.z;
          break;
        case "d":
          a[$[i]] = -s.z;
          break;
        default:
          return null;
      }
  return a;
}
function cs(t) {
  var s = {
    x: t[0],
    y: t[1]
  };
  return t.length > 2 && (s.z = t[2]), t.length > 3 && (s.m = t[3]), s;
}
function bi(t) {
  Rs(t.x), Rs(t.y);
}
function Rs(t) {
  if (typeof Number.isFinite == "function") {
    if (Number.isFinite(t))
      return;
    throw new TypeError("coordinates must be finite numbers");
  }
  if (typeof t != "number" || t !== t || !isFinite(t))
    throw new TypeError("coordinates must be finite numbers");
}
function Ai(t, s) {
  return (t.datum.datum_type === tt || t.datum.datum_type === st || t.datum.datum_type === lt) && s.datumCode !== "WGS84" || (s.datum.datum_type === tt || s.datum.datum_type === st || s.datum.datum_type === lt) && t.datumCode !== "WGS84";
}
function Bt(t, s, a, i) {
  var e, h = a.z !== void 0;
  if (bi(a), t.datum && s.datum && Ai(t, s) && (e = new B("WGS84"), a = Bt(t, e, a, i), t = e), i && t.axis !== "enu" && (a = Gi(t, a)), t.projName === "longlat")
    a = {
      x: a.x * N,
      y: a.y * N,
      z: a.z || 0
    };
  else if (t.to_meter && (a = {
    x: a.x * t.to_meter,
    y: a.y * t.to_meter,
    z: a.z || 0
  }), a = t.inverse(a), !a)
    return;
  if (t.from_greenwich && (a.x += t.from_greenwich), a = Si(t.datum, s.datum, a), !!a)
    return a = /** @type {import('./core').InterfaceCoordinates} */
    a, s.from_greenwich && (a = {
      x: a.x - s.from_greenwich,
      y: a.y,
      z: a.z || 0
    }), s.projName === "longlat" ? (s.long_wrap !== void 0 && (a.x = s.long_wrap + y(a.x - s.long_wrap)), a = {
      x: a.x * F,
      y: a.y * F,
      z: a.z || 0
    }) : (a = s.forward(a), s.to_meter && (a = {
      x: a.x / s.to_meter,
      y: a.y / s.to_meter,
      z: a.z || 0
    })), i && s.axis !== "enu" ? Pi(s, a) : (a && !h && s.projName !== "geocent" && delete a.z, a);
}
function Ni(t, s, a, i) {
  var e;
  return Array.isArray(a) ? e = cs(a) : e = { x: a.x, y: a.y, z: a.z, m: a.m }, Bt(t, s, e, i);
}
var Os = B("WGS84");
function Yt(t, s, a, i) {
  var e, h, n;
  return Array.isArray(a) ? (e = Bt(t, s, cs(a), i) || { x: NaN, y: NaN }, a.length > 2 ? (h = typeof t.name < "u" && t.name === "geocent" || typeof s.name < "u" && s.name === "geocent", h ? typeof e.z == "number" ? (
    /** @type {T} */
    [e.x, e.y, e.z].concat(a.slice(3))
  ) : (
    /** @type {T} */
    [e.x, e.y, a[2]].concat(a.slice(3))
  ) : i && typeof e.z == "number" ? (
    /** @type {T} */
    [e.x, e.y, e.z].concat(a.slice(3))
  ) : (
    /** @type {T} */
    [e.x, e.y].concat(a.slice(2))
  )) : (
    /** @type {T} */
    [e.x, e.y]
  )) : (e = Bt(t, s, { x: a.x, y: a.y, z: a.z, m: a.m }, i) || { x: NaN, y: NaN }, n = Object.keys(a), n.length === 2 || (h = typeof t.name < "u" && t.name === "geocent" || typeof s.name < "u" && s.name === "geocent", n.forEach(function(r) {
    r === "x" || r === "y" || r === "z" && (h || i) || (e[r] = a[r]);
  })), /** @type {T} */
  e);
}
function Tt(t) {
  return t instanceof B ? t : typeof t == "object" && "oProj" in t ? t.oProj : B(
    /** @type {string | PROJJSONDefinition} */
    t
  );
}
function Ii(t, s, a) {
  var i, e, h = !1, n;
  return typeof s > "u" ? (e = Tt(t), i = Os, h = !0) : (typeof /** @type {?} */
  s.x < "u" || Array.isArray(s)) && (a = /** @type {T} */
  /** @type {?} */
  s, e = Tt(t), i = Os, h = !0), i || (i = Tt(t)), e || (e = Tt(
    /** @type {string | PROJJSONDefinition | proj } */
    s
  )), a ? Yt(i, e, a) : (n = {
    /**
     * @template {TemplateCoordinates} T
     * @param {T} coords
     * @param {boolean=} enforceAxis
     * @returns {T}
     */
    forward: function(r, o) {
      return Yt(i, e, r, o);
    },
    /**
     * @template {TemplateCoordinates} T
     * @param {T} coords
     * @param {boolean=} enforceAxis
     * @returns {T}
     */
    inverse: function(r, o) {
      return Yt(e, i, r, o);
    }
  }, h && (n.oProj = e), n);
}
var ks = 6, ia = "AJSAJS", ea = "AFAFAF", nt = 65, L = 73, z = 79, ft = 86, gt = 90;
const Ci = {
  forward: ha,
  inverse: Ri,
  toPoint: ra
};
function ha(t, s) {
  return s = s || 5, Ti(Oi({
    lat: t[1],
    lon: t[0]
  }), s);
}
function Ri(t) {
  var s = us(oa(t.toUpperCase()));
  return s.lat && s.lon ? [s.lon, s.lat, s.lon, s.lat] : [s.left, s.bottom, s.right, s.top];
}
function ra(t) {
  var s = us(oa(t.toUpperCase()));
  return s.lat && s.lon ? [s.lon, s.lat] : [(s.left + s.right) / 2, (s.top + s.bottom) / 2];
}
function $t(t) {
  return t * (Math.PI / 180);
}
function Ts(t) {
  return 180 * (t / Math.PI);
}
function Oi(t) {
  var s = t.lat, a = t.lon, i = 6378137, e = 669438e-8, h = 0.9996, n, r, o, l, _, c, M, f = $t(s), d = $t(a), u, m;
  m = Math.floor((a + 180) / 6) + 1, a === 180 && (m = 60), s >= 56 && s < 64 && a >= 3 && a < 12 && (m = 32), s >= 72 && s < 84 && (a >= 0 && a < 9 ? m = 31 : a >= 9 && a < 21 ? m = 33 : a >= 21 && a < 33 ? m = 35 : a >= 33 && a < 42 && (m = 37)), n = (m - 1) * 6 - 180 + 3, u = $t(n), r = e / (1 - e), o = i / Math.sqrt(1 - e * Math.sin(f) * Math.sin(f)), l = Math.tan(f) * Math.tan(f), _ = r * Math.cos(f) * Math.cos(f), c = Math.cos(f) * (d - u), M = i * ((1 - e / 4 - 3 * e * e / 64 - 5 * e * e * e / 256) * f - (3 * e / 8 + 3 * e * e / 32 + 45 * e * e * e / 1024) * Math.sin(2 * f) + (15 * e * e / 256 + 45 * e * e * e / 1024) * Math.sin(4 * f) - 35 * e * e * e / 3072 * Math.sin(6 * f));
  var w = h * o * (c + (1 - l + _) * c * c * c / 6 + (5 - 18 * l + l * l + 72 * _ - 58 * r) * c * c * c * c * c / 120) + 5e5, E = h * (M + o * Math.tan(f) * (c * c / 2 + (5 - l + 9 * _ + 4 * _ * _) * c * c * c * c / 24 + (61 - 58 * l + l * l + 600 * _ - 330 * r) * c * c * c * c * c * c / 720));
  return s < 0 && (E += 1e7), {
    northing: Math.round(E),
    easting: Math.round(w),
    zoneNumber: m,
    zoneLetter: ki(s)
  };
}
function us(t) {
  var s = t.northing, a = t.easting, i = t.zoneLetter, e = t.zoneNumber;
  if (e < 0 || e > 60)
    return null;
  var h = 0.9996, n = 6378137, r = 669438e-8, o, l = (1 - Math.sqrt(1 - r)) / (1 + Math.sqrt(1 - r)), _, c, M, f, d, u, m, w, E, v = a - 5e5, S = s;
  i < "N" && (S -= 1e7), m = (e - 1) * 6 - 180 + 3, o = r / (1 - r), u = S / h, w = u / (n * (1 - r / 4 - 3 * r * r / 64 - 5 * r * r * r / 256)), E = w + (3 * l / 2 - 27 * l * l * l / 32) * Math.sin(2 * w) + (21 * l * l / 16 - 55 * l * l * l * l / 32) * Math.sin(4 * w) + 151 * l * l * l / 96 * Math.sin(6 * w), _ = n / Math.sqrt(1 - r * Math.sin(E) * Math.sin(E)), c = Math.tan(E) * Math.tan(E), M = o * Math.cos(E) * Math.cos(E), f = n * (1 - r) / Math.pow(1 - r * Math.sin(E) * Math.sin(E), 1.5), d = v / (_ * h);
  var x = E - _ * Math.tan(E) / f * (d * d / 2 - (5 + 3 * c + 10 * M - 4 * M * M - 9 * o) * d * d * d * d / 24 + (61 + 90 * c + 298 * M + 45 * c * c - 252 * o - 3 * M * M) * d * d * d * d * d * d / 720);
  x = Ts(x);
  var G = (d - (1 + 2 * c + M) * d * d * d / 6 + (5 - 2 * M + 28 * c - 3 * M * M + 8 * o + 24 * c * c) * d * d * d * d * d / 120) / Math.cos(E);
  G = m + Ts(G);
  var A;
  if (t.accuracy) {
    var k = us({
      northing: t.northing + t.accuracy,
      easting: t.easting + t.accuracy,
      zoneLetter: t.zoneLetter,
      zoneNumber: t.zoneNumber
    });
    A = {
      top: k.lat,
      right: k.lon,
      bottom: x,
      left: G
    };
  } else
    A = {
      lat: x,
      lon: G
    };
  return A;
}
function ki(t) {
  var s = "Z";
  return 84 >= t && t >= 72 ? s = "X" : 72 > t && t >= 64 ? s = "W" : 64 > t && t >= 56 ? s = "V" : 56 > t && t >= 48 ? s = "U" : 48 > t && t >= 40 ? s = "T" : 40 > t && t >= 32 ? s = "S" : 32 > t && t >= 24 ? s = "R" : 24 > t && t >= 16 ? s = "Q" : 16 > t && t >= 8 ? s = "P" : 8 > t && t >= 0 ? s = "N" : 0 > t && t >= -8 ? s = "M" : -8 > t && t >= -16 ? s = "L" : -16 > t && t >= -24 ? s = "K" : -24 > t && t >= -32 ? s = "J" : -32 > t && t >= -40 ? s = "H" : -40 > t && t >= -48 ? s = "G" : -48 > t && t >= -56 ? s = "F" : -56 > t && t >= -64 ? s = "E" : -64 > t && t >= -72 ? s = "D" : -72 > t && t >= -80 && (s = "C"), s;
}
function Ti(t, s) {
  var a = "00000" + t.easting, i = "00000" + t.northing;
  return t.zoneNumber + t.zoneLetter + ji(t.easting, t.northing, t.zoneNumber) + a.substr(a.length - 5, s) + i.substr(i.length - 5, s);
}
function ji(t, s, a) {
  var i = na(a), e = Math.floor(t / 1e5), h = Math.floor(s / 1e5) % 20;
  return Li(e, h, i);
}
function na(t) {
  var s = t % ks;
  return s === 0 && (s = ks), s;
}
function Li(t, s, a) {
  var i = a - 1, e = ia.charCodeAt(i), h = ea.charCodeAt(i), n = e + t - 1, r = h + s, o = !1;
  n > gt && (n = n - gt + nt - 1, o = !0), (n === L || e < L && n > L || (n > L || e < L) && o) && n++, (n === z || e < z && n > z || (n > z || e < z) && o) && (n++, n === L && n++), n > gt && (n = n - gt + nt - 1), r > ft ? (r = r - ft + nt - 1, o = !0) : o = !1, (r === L || h < L && r > L || (r > L || h < L) && o) && r++, (r === z || h < z && r > z || (r > z || h < z) && o) && (r++, r === L && r++), r > ft && (r = r - ft + nt - 1);
  var l = String.fromCharCode(n) + String.fromCharCode(r);
  return l;
}
function oa(t) {
  if (t && t.length === 0)
    throw "MGRSPoint coverting from nothing";
  for (var s = t.length, a = null, i = "", e, h = 0; !/[A-Z]/.test(e = t.charAt(h)); ) {
    if (h >= 2)
      throw "MGRSPoint bad conversion from: " + t;
    i += e, h++;
  }
  var n = parseInt(i, 10);
  if (h === 0 || h + 3 > s)
    throw "MGRSPoint bad conversion from: " + t;
  var r = t.charAt(h++);
  if (r <= "A" || r === "B" || r === "Y" || r >= "Z" || r === "I" || r === "O")
    throw "MGRSPoint zone letter " + r + " not handled: " + t;
  a = t.substring(h, h += 2);
  for (var o = na(n), l = qi(a.charAt(0), o), _ = Fi(a.charAt(1), o); _ < Ui(r); )
    _ += 2e6;
  var c = s - h;
  if (c % 2 !== 0)
    throw `MGRSPoint has to have an even number 
of digits after the zone letter and two 100km letters - front 
half for easting meters, second half for 
northing meters` + t;
  var M = c / 2, f = 0, d = 0, u, m, w, E, v;
  return M > 0 && (u = 1e5 / Math.pow(10, M), m = t.substring(h, h + M), f = parseFloat(m) * u, w = t.substring(h + M), d = parseFloat(w) * u), E = f + l, v = d + _, {
    easting: E,
    northing: v,
    zoneLetter: r,
    zoneNumber: n,
    accuracy: u
  };
}
function qi(t, s) {
  for (var a = ia.charCodeAt(s - 1), i = 1e5, e = !1; a !== t.charCodeAt(0); ) {
    if (a++, a === L && a++, a === z && a++, a > gt) {
      if (e)
        throw "Bad character: " + t;
      a = nt, e = !0;
    }
    i += 1e5;
  }
  return i;
}
function Fi(t, s) {
  if (t > "V")
    throw "MGRSPoint given invalid Northing " + t;
  for (var a = ea.charCodeAt(s - 1), i = 0, e = !1; a !== t.charCodeAt(0); ) {
    if (a++, a === L && a++, a === z && a++, a > ft) {
      if (e)
        throw "Bad character: " + t;
      a = nt, e = !0;
    }
    i += 1e5;
  }
  return i;
}
function Ui(t) {
  var s;
  switch (t) {
    case "C":
      s = 11e5;
      break;
    case "D":
      s = 2e6;
      break;
    case "E":
      s = 28e5;
      break;
    case "F":
      s = 37e5;
      break;
    case "G":
      s = 46e5;
      break;
    case "H":
      s = 55e5;
      break;
    case "J":
      s = 64e5;
      break;
    case "K":
      s = 73e5;
      break;
    case "L":
      s = 82e5;
      break;
    case "M":
      s = 91e5;
      break;
    case "N":
      s = 0;
      break;
    case "P":
      s = 8e5;
      break;
    case "Q":
      s = 17e5;
      break;
    case "R":
      s = 26e5;
      break;
    case "S":
      s = 35e5;
      break;
    case "T":
      s = 44e5;
      break;
    case "U":
      s = 53e5;
      break;
    case "V":
      s = 62e5;
      break;
    case "W":
      s = 7e6;
      break;
    case "X":
      s = 79e5;
      break;
    default:
      s = -1;
  }
  if (s >= 0)
    return s;
  throw "Invalid zone letter: " + t;
}
function _t(t, s, a) {
  if (!(this instanceof _t))
    return new _t(t, s, a);
  if (Array.isArray(t))
    this.x = t[0], this.y = t[1], this.z = t[2] || 0;
  else if (typeof t == "object")
    this.x = t.x, this.y = t.y, this.z = t.z || 0;
  else if (typeof t == "string" && typeof s > "u") {
    var i = t.split(",");
    this.x = parseFloat(i[0]), this.y = parseFloat(i[1]), this.z = parseFloat(i[2]) || 0;
  } else
    this.x = t, this.y = s, this.z = a || 0;
  console.warn("proj4.Point will be removed in version 3, use proj4.toPoint");
}
_t.fromMGRS = function(t) {
  return new _t(ra(t));
};
_t.prototype.toMGRS = function(t) {
  return ha([this.x, this.y], t);
};
var Di = 1, zi = 0.25, js = 0.046875, Ls = 0.01953125, qs = 0.01068115234375, Bi = 0.75, Hi = 0.46875, Wi = 0.013020833333333334, Qi = 0.007120768229166667, Vi = 0.3645833333333333, Ki = 0.005696614583333333, Xi = 0.3076171875;
function _s(t) {
  var s = [];
  s[0] = Di - t * (zi + t * (js + t * (Ls + t * qs))), s[1] = t * (Bi - t * (js + t * (Ls + t * qs)));
  var a = t * t;
  return s[2] = a * (Hi - t * (Wi + t * Qi)), a *= t, s[3] = a * (Vi - t * Ki), s[4] = a * t * Xi, s;
}
function Mt(t, s, a, i) {
  return a *= s, s *= s, i[0] * t - a * (i[1] + s * (i[2] + s * (i[3] + s * i[4])));
}
var Ji = 20;
function Ms(t, s, a) {
  for (var i = 1 / (1 - s), e = t, h = Ji; h; --h) {
    var n = Math.sin(e), r = 1 - s * n * n;
    if (r = (Mt(e, n, Math.cos(e), a) - t) * (r * Math.sqrt(r)) * i, e -= r, Math.abs(r) < p)
      return e;
  }
  return e;
}
function Zi() {
  this.x0 = this.x0 !== void 0 ? this.x0 : 0, this.y0 = this.y0 !== void 0 ? this.y0 : 0, this.long0 = this.long0 !== void 0 ? this.long0 : 0, this.lat0 = this.lat0 !== void 0 ? this.lat0 : 0, this.es && (this.en = _s(this.es), this.ml0 = Mt(this.lat0, Math.sin(this.lat0), Math.cos(this.lat0), this.en));
}
function Yi(t) {
  var s = t.x, a = t.y, i = y(s - this.long0, this.over), e, h, n, r = Math.sin(a), o = Math.cos(a);
  if (this.es) {
    var l = o * i, _ = Math.pow(l, 2), c = this.ep2 * Math.pow(o, 2), M = Math.pow(c, 2), f = Math.abs(o) > p ? Math.tan(a) : 0, d = Math.pow(f, 2), u = Math.pow(d, 2);
    e = 1 - this.es * Math.pow(r, 2), l = l / Math.sqrt(e);
    var m = Mt(a, r, o, this.en);
    h = this.a * (this.k0 * l * (1 + _ / 6 * (1 - d + c + _ / 20 * (5 - 18 * d + u + 14 * c - 58 * d * c + _ / 42 * (61 + 179 * u - u * d - 479 * d))))) + this.x0, n = this.a * (this.k0 * (m - this.ml0 + r * i * l / 2 * (1 + _ / 12 * (5 - d + 9 * c + 4 * M + _ / 30 * (61 + u - 58 * d + 270 * c - 330 * d * c + _ / 56 * (1385 + 543 * u - u * d - 3111 * d)))))) + this.y0;
  } else {
    var w = o * Math.sin(i);
    if (Math.abs(Math.abs(w) - 1) < p)
      return 93;
    if (h = 0.5 * this.a * this.k0 * Math.log((1 + w) / (1 - w)) + this.x0, n = o * Math.cos(i) / Math.sqrt(1 - Math.pow(w, 2)), w = Math.abs(n), w >= 1) {
      if (w - 1 > p)
        return 93;
      n = 0;
    } else
      n = Math.acos(n);
    a < 0 && (n = -n), n = this.a * this.k0 * (n - this.lat0) + this.y0;
  }
  return t.x = h, t.y = n, t;
}
function $i(t) {
  var s, a, i, e, h = (t.x - this.x0) * (1 / this.a), n = (t.y - this.y0) * (1 / this.a);
  if (this.es)
    if (s = this.ml0 + n / this.k0, a = Ms(s, this.es, this.en), Math.abs(a) < g) {
      var r = Math.sin(a), o = Math.cos(a), l = Math.abs(o) > p ? Math.tan(a) : 0, _ = this.ep2 * Math.pow(o, 2), c = Math.pow(_, 2), M = Math.pow(l, 2), f = Math.pow(M, 2);
      s = 1 - this.es * Math.pow(r, 2);
      var d = h * Math.sqrt(s) / this.k0, u = Math.pow(d, 2);
      s = s * l, i = a - s * u / (1 - this.es) * 0.5 * (1 - u / 12 * (5 + 3 * M - 9 * _ * M + _ - 4 * c - u / 30 * (61 + 90 * M - 252 * _ * M + 45 * f + 46 * _ - u / 56 * (1385 + 3633 * M + 4095 * f + 1574 * f * M)))), e = y(this.long0 + d * (1 - u / 6 * (1 + 2 * M + _ - u / 20 * (5 + 28 * M + 24 * f + 8 * _ * M + 6 * _ - u / 42 * (61 + 662 * M + 1320 * f + 720 * f * M)))) / o, this.over);
    } else
      i = g * Nt(n), e = 0;
  else {
    var m = Math.exp(h / this.k0), w = 0.5 * (m - 1 / m), E = this.lat0 + n / this.k0, v = Math.cos(E);
    s = Math.sqrt((1 - Math.pow(v, 2)) / (1 + Math.pow(w, 2))), i = Math.asin(s), n < 0 && (i = -i), w === 0 && v === 0 ? e = 0 : e = y(Math.atan2(w, v) + this.long0, this.over);
  }
  return t.x = e, t.y = i, t;
}
var te = ["Fast_Transverse_Mercator", "Fast Transverse Mercator"];
const qt = {
  init: Zi,
  forward: Yi,
  inverse: $i,
  names: te
};
function la(t) {
  var s = Math.exp(t);
  return s = (s - 1 / s) / 2, s;
}
function q(t, s) {
  t = Math.abs(t), s = Math.abs(s);
  var a = Math.max(t, s), i = Math.min(t, s) / (a || 1);
  return a * Math.sqrt(1 + Math.pow(i, 2));
}
function se(t) {
  var s = 1 + t, a = s - 1;
  return a === 0 ? t : t * Math.log(s) / a;
}
function ae(t) {
  var s = Math.abs(t);
  return s = se(s * (1 + s / (q(1, s) + 1))), t < 0 ? -s : s;
}
function ds(t, s) {
  for (var a = 2 * Math.cos(2 * s), i = t.length - 1, e = t[i], h = 0, n; --i >= 0; )
    n = -h + a * e + t[i], h = e, e = n;
  return s + n * Math.sin(2 * s);
}
function ie(t, s) {
  for (var a = 2 * Math.cos(s), i = t.length - 1, e = t[i], h = 0, n; --i >= 0; )
    n = -h + a * e + t[i], h = e, e = n;
  return Math.sin(s) * n;
}
function ee(t) {
  var s = Math.exp(t);
  return s = (s + 1 / s) / 2, s;
}
function ca(t, s, a) {
  for (var i = Math.sin(s), e = Math.cos(s), h = la(a), n = ee(a), r = 2 * e * n, o = -2 * i * h, l = t.length - 1, _ = t[l], c = 0, M = 0, f = 0, d, u; --l >= 0; )
    d = M, u = c, M = _, c = f, _ = -d + r * M - o * c + t[l], f = -u + o * M + r * c;
  return r = i * n, o = e * h, [r * _ - o * f, r * f + o * _];
}
function he() {
  if (!this.approx && (isNaN(this.es) || this.es <= 0))
    throw new Error('Incorrect elliptical usage. Try using the +approx option in the proj string, or PROJECTION["Fast_Transverse_Mercator"] in the WKT.');
  this.approx && (qt.init.apply(this), this.forward = qt.forward, this.inverse = qt.inverse), this.x0 = this.x0 !== void 0 ? this.x0 : 0, this.y0 = this.y0 !== void 0 ? this.y0 : 0, this.long0 = this.long0 !== void 0 ? this.long0 : 0, this.lat0 = this.lat0 !== void 0 ? this.lat0 : 0, this.k0 = this.k0 !== void 0 ? this.k0 : 1, this.cgb = [], this.cbg = [], this.utg = [], this.gtu = [];
  var t = this.es / (1 + Math.sqrt(1 - this.es)), s = t / (2 - t), a = s;
  this.cgb[0] = s * (2 + s * (-2 / 3 + s * (-2 + s * (116 / 45 + s * (26 / 45 + s * (-2854 / 675)))))), this.cbg[0] = s * (-2 + s * (2 / 3 + s * (4 / 3 + s * (-82 / 45 + s * (32 / 45 + s * (4642 / 4725)))))), a = a * s, this.cgb[1] = a * (7 / 3 + s * (-8 / 5 + s * (-227 / 45 + s * (2704 / 315 + s * (2323 / 945))))), this.cbg[1] = a * (5 / 3 + s * (-16 / 15 + s * (-13 / 9 + s * (904 / 315 + s * (-1522 / 945))))), a = a * s, this.cgb[2] = a * (56 / 15 + s * (-136 / 35 + s * (-1262 / 105 + s * (73814 / 2835)))), this.cbg[2] = a * (-26 / 15 + s * (34 / 21 + s * (8 / 5 + s * (-12686 / 2835)))), a = a * s, this.cgb[3] = a * (4279 / 630 + s * (-332 / 35 + s * (-399572 / 14175))), this.cbg[3] = a * (1237 / 630 + s * (-12 / 5 + s * (-24832 / 14175))), a = a * s, this.cgb[4] = a * (4174 / 315 + s * (-144838 / 6237)), this.cbg[4] = a * (-734 / 315 + s * (109598 / 31185)), a = a * s, this.cgb[5] = a * (601676 / 22275), this.cbg[5] = a * (444337 / 155925), a = Math.pow(s, 2), this.Qn = this.k0 / (1 + s) * (1 + a * (1 / 4 + a * (1 / 64 + a / 256))), this.utg[0] = s * (-0.5 + s * (2 / 3 + s * (-37 / 96 + s * (1 / 360 + s * (81 / 512 + s * (-96199 / 604800)))))), this.gtu[0] = s * (0.5 + s * (-2 / 3 + s * (5 / 16 + s * (41 / 180 + s * (-127 / 288 + s * (7891 / 37800)))))), this.utg[1] = a * (-1 / 48 + s * (-1 / 15 + s * (437 / 1440 + s * (-46 / 105 + s * (1118711 / 3870720))))), this.gtu[1] = a * (13 / 48 + s * (-3 / 5 + s * (557 / 1440 + s * (281 / 630 + s * (-1983433 / 1935360))))), a = a * s, this.utg[2] = a * (-17 / 480 + s * (37 / 840 + s * (209 / 4480 + s * (-5569 / 90720)))), this.gtu[2] = a * (61 / 240 + s * (-103 / 140 + s * (15061 / 26880 + s * (167603 / 181440)))), a = a * s, this.utg[3] = a * (-4397 / 161280 + s * (11 / 504 + s * (830251 / 7257600))), this.gtu[3] = a * (49561 / 161280 + s * (-179 / 168 + s * (6601661 / 7257600))), a = a * s, this.utg[4] = a * (-4583 / 161280 + s * (108847 / 3991680)), this.gtu[4] = a * (34729 / 80640 + s * (-3418889 / 1995840)), a = a * s, this.utg[5] = a * (-20648693 / 638668800), this.gtu[5] = a * (212378941 / 319334400);
  var i = ds(this.cbg, this.lat0);
  this.Zb = -this.Qn * (i + ie(this.gtu, 2 * i));
}
function re(t) {
  var s = y(t.x - this.long0, this.over), a = t.y;
  a = ds(this.cbg, a);
  var i = Math.sin(a), e = Math.cos(a), h = Math.sin(s), n = Math.cos(s);
  a = Math.atan2(i, n * e), s = Math.atan2(h * e, q(i, e * n)), s = ae(Math.tan(s));
  var r = ca(this.gtu, 2 * a, 2 * s);
  a = a + r[0], s = s + r[1];
  var o, l;
  return Math.abs(s) <= 2.623395162778 ? (o = this.a * (this.Qn * s) + this.x0, l = this.a * (this.Qn * a + this.Zb) + this.y0) : (o = 1 / 0, l = 1 / 0), t.x = o, t.y = l, t;
}
function ne(t) {
  var s = (t.x - this.x0) * (1 / this.a), a = (t.y - this.y0) * (1 / this.a);
  a = (a - this.Zb) / this.Qn, s = s / this.Qn;
  var i, e;
  if (Math.abs(s) <= 2.623395162778) {
    var h = ca(this.utg, 2 * a, 2 * s);
    a = a + h[0], s = s + h[1], s = Math.atan(la(s));
    var n = Math.sin(a), r = Math.cos(a), o = Math.sin(s), l = Math.cos(s);
    a = Math.atan2(n * l, q(o, l * r)), s = Math.atan2(o, l * r), i = y(s + this.long0, this.over), e = ds(this.cgb, a);
  } else
    i = 1 / 0, e = 1 / 0;
  return t.x = i, t.y = e, t;
}
var oe = ["Extended_Transverse_Mercator", "Extended Transverse Mercator", "etmerc", "Transverse_Mercator", "Transverse Mercator", "Gauss Kruger", "Gauss_Kruger", "tmerc"];
const Ft = {
  init: he,
  forward: re,
  inverse: ne,
  names: oe
};
function le(t, s) {
  if (t === void 0) {
    if (t = Math.floor((y(s) + Math.PI) * 30 / Math.PI) + 1, t < 0)
      return 0;
    if (t > 60)
      return 60;
  }
  return t;
}
var ce = "etmerc";
function ue() {
  var t = le(this.zone, this.long0);
  if (t === void 0)
    throw new Error("unknown utm zone");
  this.lat0 = 0, this.long0 = (6 * Math.abs(t) - 183) * N, this.x0 = 5e5, this.y0 = this.utmSouth ? 1e7 : 0, this.k0 = 0.9996, Ft.init.apply(this), this.forward = Ft.forward, this.inverse = Ft.inverse;
}
var _e = ["Universal Transverse Mercator System", "utm"];
const Me = {
  init: ue,
  names: _e,
  dependsOn: ce
};
function fs(t, s) {
  return Math.pow((1 - t) / (1 + t), s);
}
var de = 20;
function fe() {
  var t = Math.sin(this.lat0), s = Math.cos(this.lat0);
  s *= s, this.rc = Math.sqrt(1 - this.es) / (1 - this.es * t * t), this.C = Math.sqrt(1 + this.es * s * s / (1 - this.es)), this.phic0 = Math.asin(t / this.C), this.ratexp = 0.5 * this.C * this.e, this.K = Math.tan(0.5 * this.phic0 + P) / (Math.pow(Math.tan(0.5 * this.lat0 + P), this.C) * fs(this.e * t, this.ratexp));
}
function ge(t) {
  var s = t.x, a = t.y;
  return t.y = 2 * Math.atan(this.K * Math.pow(Math.tan(0.5 * a + P), this.C) * fs(this.e * Math.sin(a), this.ratexp)) - g, t.x = this.C * s, t;
}
function me(t) {
  for (var s = 1e-14, a = t.x / this.C, i = t.y, e = Math.pow(Math.tan(0.5 * i + P) / this.K, 1 / this.C), h = de; h > 0 && (i = 2 * Math.atan(e * fs(this.e * Math.sin(t.y), -0.5 * this.e)) - g, !(Math.abs(i - t.y) < s)); --h)
    t.y = i;
  return h ? (t.x = a, t.y = i, t) : null;
}
const gs = {
  init: fe,
  forward: ge,
  inverse: me
};
function pe() {
  gs.init.apply(this), this.rc && (this.sinc0 = Math.sin(this.phic0), this.cosc0 = Math.cos(this.phic0), this.R2 = 2 * this.rc, this.title || (this.title = "Oblique Stereographic Alternative"));
}
function ye(t) {
  var s, a, i, e;
  return t.x = y(t.x - this.long0, this.over), gs.forward.apply(this, [t]), s = Math.sin(t.y), a = Math.cos(t.y), i = Math.cos(t.x), e = this.k0 * this.R2 / (1 + this.sinc0 * s + this.cosc0 * a * i), t.x = e * a * Math.sin(t.x), t.y = e * (this.cosc0 * s - this.sinc0 * a * i), t.x = this.a * t.x + this.x0, t.y = this.a * t.y + this.y0, t;
}
function we(t) {
  var s, a, i, e, h;
  if (t.x = (t.x - this.x0) / this.a, t.y = (t.y - this.y0) / this.a, t.x /= this.k0, t.y /= this.k0, h = q(t.x, t.y)) {
    var n = 2 * Math.atan2(h, this.R2);
    s = Math.sin(n), a = Math.cos(n), e = Math.asin(a * this.sinc0 + t.y * s * this.cosc0 / h), i = Math.atan2(t.x * s, h * this.cosc0 * a - t.y * this.sinc0 * s);
  } else
    e = this.phic0, i = 0;
  return t.x = i, t.y = e, gs.inverse.apply(this, [t]), t.x = y(t.x + this.long0, this.over), t;
}
var Ee = ["Stereographic_North_Pole", "Oblique_Stereographic", "sterea", "Oblique Stereographic Alternative", "Double_Stereographic"];
const ve = {
  init: pe,
  forward: ye,
  inverse: we,
  names: Ee
};
function ms(t, s, a) {
  return s *= a, Math.tan(0.5 * (g + t)) * Math.pow((1 - s) / (1 + s), 0.5 * a);
}
function Se() {
  this.x0 = this.x0 || 0, this.y0 = this.y0 || 0, this.lat0 = this.lat0 || 0, this.long0 = this.long0 || 0, this.coslat0 = Math.cos(this.lat0), this.sinlat0 = Math.sin(this.lat0), this.sphere ? !isNaN(this.lat_ts) && Math.abs(this.coslat0) <= p && (this.k0 = 0.5 * (1 + Nt(this.lat0) * Math.sin(this.lat_ts))) : (Math.abs(this.coslat0) <= p && (this.lat0 > 0 ? this.con = 1 : this.con = -1), this.cons = Math.sqrt(Math.pow(1 + this.e, 1 + this.e) * Math.pow(1 - this.e, 1 - this.e)), !isNaN(this.lat_ts) && Math.abs(this.coslat0) <= p && Math.abs(Math.cos(this.lat_ts)) > p && (this.k0 = 0.5 * this.cons * Q(this.e, Math.sin(this.lat_ts), Math.cos(this.lat_ts)) / H(this.e, this.con * this.lat_ts, this.con * Math.sin(this.lat_ts))), this.ms1 = Q(this.e, this.sinlat0, this.coslat0), this.X0 = 2 * Math.atan(ms(this.lat0, this.sinlat0, this.e)) - g, this.cosX0 = Math.cos(this.X0), this.sinX0 = Math.sin(this.X0));
}
function xe(t) {
  var s = t.x, a = t.y, i = Math.sin(a), e = Math.cos(a), h, n, r, o, l, _, c = y(s - this.long0, this.over);
  return Math.abs(Math.abs(s - this.long0) - Math.PI) <= p && Math.abs(a + this.lat0) <= p ? (t.x = NaN, t.y = NaN, t) : this.sphere ? (h = 2 * this.k0 / (1 + this.sinlat0 * i + this.coslat0 * e * Math.cos(c)), t.x = this.a * h * e * Math.sin(c) + this.x0, t.y = this.a * h * (this.coslat0 * i - this.sinlat0 * e * Math.cos(c)) + this.y0, t) : (n = 2 * Math.atan(ms(a, i, this.e)) - g, o = Math.cos(n), r = Math.sin(n), Math.abs(this.coslat0) <= p ? (l = H(this.e, a * this.con, this.con * i), _ = 2 * this.a * this.k0 * l / this.cons, t.x = this.x0 + _ * Math.sin(s - this.long0), t.y = this.y0 - this.con * _ * Math.cos(s - this.long0), t) : (Math.abs(this.sinlat0) < p ? (h = 2 * this.a * this.k0 / (1 + o * Math.cos(c)), t.y = h * r) : (h = 2 * this.a * this.k0 * this.ms1 / (this.cosX0 * (1 + this.sinX0 * r + this.cosX0 * o * Math.cos(c))), t.y = h * (this.cosX0 * r - this.sinX0 * o * Math.cos(c)) + this.y0), t.x = h * o * Math.sin(c) + this.x0, t));
}
function Ge(t) {
  t.x -= this.x0, t.y -= this.y0;
  var s, a, i, e, h, n = Math.sqrt(t.x * t.x + t.y * t.y);
  if (this.sphere) {
    var r = 2 * Math.atan(n / (2 * this.a * this.k0));
    return s = this.long0, a = this.lat0, n <= p ? (t.x = s, t.y = a, t) : (a = Math.asin(Math.cos(r) * this.sinlat0 + t.y * Math.sin(r) * this.coslat0 / n), Math.abs(this.coslat0) < p ? this.lat0 > 0 ? s = y(this.long0 + Math.atan2(t.x, -1 * t.y), this.over) : s = y(this.long0 + Math.atan2(t.x, t.y), this.over) : s = y(this.long0 + Math.atan2(t.x * Math.sin(r), n * this.coslat0 * Math.cos(r) - t.y * this.sinlat0 * Math.sin(r)), this.over), t.x = s, t.y = a, t);
  } else if (Math.abs(this.coslat0) <= p) {
    if (n <= p)
      return a = this.lat0, s = this.long0, t.x = s, t.y = a, t;
    t.x *= this.con, t.y *= this.con, i = n * this.cons / (2 * this.a * this.k0), a = this.con * bt(this.e, i), s = this.con * y(this.con * this.long0 + Math.atan2(t.x, -1 * t.y), this.over);
  } else
    e = 2 * Math.atan(n * this.cosX0 / (2 * this.a * this.k0 * this.ms1)), s = this.long0, n <= p ? h = this.X0 : (h = Math.asin(Math.cos(e) * this.sinX0 + t.y * Math.sin(e) * this.cosX0 / n), s = y(this.long0 + Math.atan2(t.x * Math.sin(e), n * this.cosX0 * Math.cos(e) - t.y * this.sinX0 * Math.sin(e)), this.over)), a = -1 * bt(this.e, Math.tan(0.5 * (g + h)));
  return t.x = s, t.y = a, t;
}
var Pe = ["stere", "Stereographic_South_Pole", "Polar_Stereographic_variant_A", "Polar_Stereographic_variant_B", "Polar_Stereographic"];
const be = {
  init: Se,
  forward: xe,
  inverse: Ge,
  names: Pe,
  ssfn_: ms
};
function Ae() {
  this.k0 || (this.k0 = 1);
  var t = this.lat0;
  this.lambda0 = this.long0;
  var s = Math.sin(t), a = this.a, i = this.rf, e = 1 / i, h = 2 * e - Math.pow(e, 2), n = this.e = Math.sqrt(h);
  this.R = this.k0 * a * Math.sqrt(1 - h) / (1 - h * Math.pow(s, 2)), this.alpha = Math.sqrt(1 + h / (1 - h) * Math.pow(Math.cos(t), 4)), this.b0 = Math.asin(s / this.alpha);
  var r = Math.log(Math.tan(Math.PI / 4 + this.b0 / 2)), o = Math.log(Math.tan(Math.PI / 4 + t / 2)), l = Math.log((1 + n * s) / (1 - n * s));
  this.K = r - this.alpha * o + this.alpha * n / 2 * l;
}
function Ne(t) {
  var s = Math.log(Math.tan(Math.PI / 4 - t.y / 2)), a = this.e / 2 * Math.log((1 + this.e * Math.sin(t.y)) / (1 - this.e * Math.sin(t.y))), i = -this.alpha * (s + a) + this.K, e = 2 * (Math.atan(Math.exp(i)) - Math.PI / 4), h = this.alpha * (t.x - this.lambda0), n = Math.atan(Math.sin(h) / (Math.sin(this.b0) * Math.tan(e) + Math.cos(this.b0) * Math.cos(h))), r = Math.asin(Math.cos(this.b0) * Math.sin(e) - Math.sin(this.b0) * Math.cos(e) * Math.cos(h));
  return t.y = this.R / 2 * Math.log((1 + Math.sin(r)) / (1 - Math.sin(r))) + this.y0, t.x = this.R * n + this.x0, t;
}
function Ie(t) {
  for (var s = t.x - this.x0, a = t.y - this.y0, i = s / this.R, e = 2 * (Math.atan(Math.exp(a / this.R)) - Math.PI / 4), h = Math.asin(Math.cos(this.b0) * Math.sin(e) + Math.sin(this.b0) * Math.cos(e) * Math.cos(i)), n = Math.atan(Math.sin(i) / (Math.cos(this.b0) * Math.cos(i) - Math.sin(this.b0) * Math.tan(e))), r = this.lambda0 + n / this.alpha, o = 0, l = h, _ = -1e3, c = 0; Math.abs(l - _) > 1e-7; ) {
    if (++c > 20)
      return;
    o = 1 / this.alpha * (Math.log(Math.tan(Math.PI / 4 + h / 2)) - this.K) + this.e * Math.log(Math.tan(Math.PI / 4 + Math.asin(this.e * Math.sin(l)) / 2)), _ = l, l = 2 * Math.atan(Math.exp(o)) - Math.PI / 2;
  }
  return t.x = r, t.y = l, t;
}
var Ce = ["somerc"];
const Re = {
  init: Ae,
  forward: Ne,
  inverse: Ie,
  names: Ce
};
var ht = 1e-7;
function Oe(t) {
  var s = ["Hotine_Oblique_Mercator", "Hotine_Oblique_Mercator_variant_A", "Hotine_Oblique_Mercator_Azimuth_Natural_Origin"], a = typeof t.projName == "object" ? Object.keys(t.projName)[0] : t.projName;
  return "no_uoff" in t || "no_off" in t || s.indexOf(a) !== -1 || s.indexOf($s(a)) !== -1;
}
function ke() {
  var t, s, a, i, e, h, n, r, o, l, _ = 0, c, M = 0, f = 0, d = 0, u = 0, m = 0, w = 0;
  this.k0 || (this.k0 = 1), this.no_off = Oe(this), this.no_rot = "no_rot" in this;
  var E = !1;
  "alpha" in this && (E = !0);
  var v = !1;
  if ("rectified_grid_angle" in this && (v = !0), E && (w = this.alpha), v && (_ = this.rectified_grid_angle, E || (w = 0, E = !0)), E || v)
    M = this.longc;
  else if (f = this.long1, u = this.lat1, d = this.long2, m = this.lat2, Math.abs(u - m) <= ht || (t = Math.abs(u)) <= ht || Math.abs(t - g) <= ht || Math.abs(Math.abs(this.lat0) - g) <= ht || Math.abs(Math.abs(m) - g) <= ht)
    throw new Error();
  var S = 1 - this.es;
  s = Math.sqrt(S), Math.abs(this.lat0) > p ? (r = Math.sin(this.lat0), a = Math.cos(this.lat0), t = 1 - this.es * r * r, this.B = a * a, this.B = Math.sqrt(1 + this.es * this.B * this.B / S), this.A = this.B * this.k0 * s / t, i = this.B * s / (a * Math.sqrt(t)), e = i * i - 1, e <= 0 ? e = 0 : (e = Math.sqrt(e), this.lat0 < 0 && (e = -e)), this.E = e += i, this.E *= Math.pow(H(this.e, this.lat0, r), this.B)) : (this.B = 1 / s, this.A = this.k0, this.E = i = e = 1), E || v ? (E ? (c = Math.asin(Math.sin(w) / i), v || (_ = w)) : (c = _, w = Math.asin(i * Math.sin(c))), this.lam0 = M - Math.asin(0.5 * (e - 1 / e) * Math.tan(c)) / this.B) : (h = Math.pow(H(this.e, u, Math.sin(u)), this.B), n = Math.pow(H(this.e, m, Math.sin(m)), this.B), e = this.E / h, o = (n - h) / (n + h), l = this.E * this.E, l = (l - n * h) / (l + n * h), t = f - d, t < -Math.PI ? d -= Gt : t > Math.PI && (d += Gt), this.lam0 = y(0.5 * (f + d) - Math.atan(l * Math.tan(0.5 * this.B * (f - d)) / o) / this.B, this.over), c = Math.atan(2 * Math.sin(this.B * y(f - this.lam0, this.over)) / (e - 1 / e)), _ = w = Math.asin(i * Math.sin(c))), this.singam = Math.sin(c), this.cosgam = Math.cos(c), this.sinrot = Math.sin(_), this.cosrot = Math.cos(_), this.rB = 1 / this.B, this.ArB = this.A * this.rB, this.BrA = 1 / this.ArB, this.no_off ? this.u_0 = 0 : (this.u_0 = Math.abs(this.ArB * Math.atan(Math.sqrt(i * i - 1) / Math.cos(w))), this.lat0 < 0 && (this.u_0 = -this.u_0)), e = 0.5 * c, this.v_pole_n = this.ArB * Math.log(Math.tan(P - e)), this.v_pole_s = this.ArB * Math.log(Math.tan(P + e));
}
function Te(t) {
  var s = {}, a, i, e, h, n, r, o, l;
  if (t.x = t.x - this.lam0, Math.abs(Math.abs(t.y) - g) > p) {
    if (n = this.E / Math.pow(H(this.e, t.y, Math.sin(t.y)), this.B), r = 1 / n, a = 0.5 * (n - r), i = 0.5 * (n + r), h = Math.sin(this.B * t.x), e = (a * this.singam - h * this.cosgam) / i, Math.abs(Math.abs(e) - 1) < p)
      throw new Error();
    l = 0.5 * this.ArB * Math.log((1 - e) / (1 + e)), r = Math.cos(this.B * t.x), Math.abs(r) < ht ? o = this.A * t.x : o = this.ArB * Math.atan2(a * this.cosgam + h * this.singam, r);
  } else
    l = t.y > 0 ? this.v_pole_n : this.v_pole_s, o = this.ArB * t.y;
  return this.no_rot ? (s.x = o, s.y = l) : (o -= this.u_0, s.x = l * this.cosrot + o * this.sinrot, s.y = o * this.cosrot - l * this.sinrot), s.x = this.a * s.x + this.x0, s.y = this.a * s.y + this.y0, t.z !== void 0 && (s.z = t.z), t.m !== void 0 && (s.m = t.m), s;
}
function je(t) {
  var s, a, i, e, h, n, r, o = {};
  if (t.x = (t.x - this.x0) * (1 / this.a), t.y = (t.y - this.y0) * (1 / this.a), this.no_rot ? (a = t.y, s = t.x) : (a = t.x * this.cosrot - t.y * this.sinrot, s = t.y * this.cosrot + t.x * this.sinrot + this.u_0), i = Math.exp(-this.BrA * a), e = 0.5 * (i - 1 / i), h = 0.5 * (i + 1 / i), n = Math.sin(this.BrA * s), r = (n * this.cosgam + e * this.singam) / h, Math.abs(Math.abs(r) - 1) < p)
    o.x = 0, o.y = r < 0 ? -g : g;
  else {
    if (o.y = this.E / Math.sqrt((1 + r) / (1 - r)), o.y = bt(this.e, Math.pow(o.y, 1 / this.B)), o.y === 1 / 0)
      throw new Error();
    o.x = -this.rB * Math.atan2(e * this.cosgam - n * this.singam, Math.cos(this.BrA * s));
  }
  return o.x += this.lam0, t.z !== void 0 && (o.z = t.z), t.m !== void 0 && (o.m = t.m), o;
}
var Le = ["Hotine_Oblique_Mercator", "Hotine Oblique Mercator", "Hotine_Oblique_Mercator_variant_A", "Hotine_Oblique_Mercator_Variant_B", "Hotine_Oblique_Mercator_Azimuth_Natural_Origin", "Hotine_Oblique_Mercator_Two_Point_Natural_Origin", "Hotine_Oblique_Mercator_Azimuth_Center", "Oblique_Mercator", "omerc"];
const qe = {
  init: ke,
  forward: Te,
  inverse: je,
  names: Le
};
function Fe() {
  if (this.lat2 || (this.lat2 = this.lat1), this.k0 || (this.k0 = 1), this.x0 = this.x0 || 0, this.y0 = this.y0 || 0, this.long0 = this.long0 || 0, !(Math.abs(this.lat1 + this.lat2) < p)) {
    var t = this.b / this.a;
    this.e = Math.sqrt(1 - t * t);
    var s = Math.sin(this.lat1), a = Math.cos(this.lat1), i = Q(this.e, s, a), e = H(this.e, this.lat1, s), h = Math.sin(this.lat2), n = Math.cos(this.lat2), r = Q(this.e, h, n), o = H(this.e, this.lat2, h), l = H(this.e, this.lat0, Math.sin(this.lat0));
    Math.abs(this.lat1 - this.lat2) > p ? this.ns = Math.log(i / r) / Math.log(e / o) : this.ns = s, isNaN(this.ns) && (this.ns = s), this.f0 = i / (this.ns * Math.pow(e, this.ns)), this.rh = Math.abs(Math.abs(this.lat0) - g) < p ? 0 : this.a * this.f0 * Math.pow(l, this.ns), this.title || (this.title = "Lambert Conformal Conic");
  }
}
function Ue(t) {
  var s = t.x, a = t.y;
  Math.abs(2 * Math.abs(a) - Math.PI) <= p && (a = Nt(a) * (g - 2 * p));
  var i = Math.abs(Math.abs(a) - g), e, h;
  if (i > p)
    e = H(this.e, a, Math.sin(a)), h = this.a * this.f0 * Math.pow(e, this.ns);
  else {
    if (i = a * this.ns, i <= 0)
      return null;
    h = 0;
  }
  var n = this.ns * y(s - this.long0, this.over);
  return t.x = this.k0 * (h * Math.sin(n)) + this.x0, t.y = this.k0 * (this.rh - h * Math.cos(n)) + this.y0, t;
}
function De(t) {
  var s, a, i, e, h, n = (t.x - this.x0) / this.k0, r = this.rh - (t.y - this.y0) / this.k0;
  this.ns > 0 ? (s = Math.sqrt(n * n + r * r), a = 1) : (s = -Math.sqrt(n * n + r * r), a = -1);
  var o = 0;
  if (s !== 0 && (o = Math.atan2(a * n, a * r)), s !== 0 || this.ns > 0) {
    if (a = 1 / this.ns, i = Math.pow(s / (this.a * this.f0), a), e = bt(this.e, i), e === -9999)
      return null;
  } else
    e = -g;
  return h = y(o / this.ns + this.long0, this.over), t.x = h, t.y = e, t;
}
var ze = [
  "Lambert Tangential Conformal Conic Projection",
  "Lambert_Conformal_Conic",
  "Lambert_Conformal_Conic_1SP",
  "Lambert_Conformal_Conic_2SP",
  "lcc",
  "Lambert Conic Conformal (1SP)",
  "Lambert Conic Conformal (2SP)"
];
const Be = {
  init: Fe,
  forward: Ue,
  inverse: De,
  names: ze
};
function He() {
  this.a = 6377397155e-3, this.es = 0.006674372230614, this.e = Math.sqrt(this.es), this.lat0 || (this.lat0 = 0.863937979737193), this.long0 || (this.long0 = 0.7417649320975901 - 0.308341501185665), this.k0 || (this.k0 = 0.9999), this.s45 = 0.785398163397448, this.s90 = 2 * this.s45, this.fi0 = this.lat0, this.e2 = this.es, this.e = Math.sqrt(this.e2), this.alfa = Math.sqrt(1 + this.e2 * Math.pow(Math.cos(this.fi0), 4) / (1 - this.e2)), this.uq = 1.04216856380474, this.u0 = Math.asin(Math.sin(this.fi0) / this.alfa), this.g = Math.pow((1 + this.e * Math.sin(this.fi0)) / (1 - this.e * Math.sin(this.fi0)), this.alfa * this.e / 2), this.k = Math.tan(this.u0 / 2 + this.s45) / Math.pow(Math.tan(this.fi0 / 2 + this.s45), this.alfa) * this.g, this.k1 = this.k0, this.n0 = this.a * Math.sqrt(1 - this.e2) / (1 - this.e2 * Math.pow(Math.sin(this.fi0), 2)), this.s0 = 1.37008346281555, this.n = Math.sin(this.s0), this.ro0 = this.k1 * this.n0 / Math.tan(this.s0), this.ad = this.s90 - this.uq;
}
function We(t) {
  var s, a, i, e, h, n, r, o = t.x, l = t.y, _ = y(o - this.long0, this.over);
  return s = Math.pow((1 + this.e * Math.sin(l)) / (1 - this.e * Math.sin(l)), this.alfa * this.e / 2), a = 2 * (Math.atan(this.k * Math.pow(Math.tan(l / 2 + this.s45), this.alfa) / s) - this.s45), i = -_ * this.alfa, e = Math.asin(Math.cos(this.ad) * Math.sin(a) + Math.sin(this.ad) * Math.cos(a) * Math.cos(i)), h = Math.asin(Math.cos(a) * Math.sin(i) / Math.cos(e)), n = this.n * h, r = this.ro0 * Math.pow(Math.tan(this.s0 / 2 + this.s45), this.n) / Math.pow(Math.tan(e / 2 + this.s45), this.n), t.y = r * Math.cos(n) / 1, t.x = r * Math.sin(n) / 1, this.czech || (t.y *= -1, t.x *= -1), t;
}
function Qe(t) {
  var s, a, i, e, h, n, r, o, l = t.x;
  t.x = t.y, t.y = l, this.czech || (t.y *= -1, t.x *= -1), n = Math.sqrt(t.x * t.x + t.y * t.y), h = Math.atan2(t.y, t.x), e = h / Math.sin(this.s0), i = 2 * (Math.atan(Math.pow(this.ro0 / n, 1 / this.n) * Math.tan(this.s0 / 2 + this.s45)) - this.s45), s = Math.asin(Math.cos(this.ad) * Math.sin(i) - Math.sin(this.ad) * Math.cos(i) * Math.cos(e)), a = Math.asin(Math.cos(i) * Math.sin(e) / Math.cos(s)), t.x = this.long0 - a / this.alfa, r = s, o = 0;
  var _ = 0;
  do
    t.y = 2 * (Math.atan(Math.pow(this.k, -1 / this.alfa) * Math.pow(Math.tan(s / 2 + this.s45), 1 / this.alfa) * Math.pow((1 + this.e * Math.sin(r)) / (1 - this.e * Math.sin(r)), this.e / 2)) - this.s45), Math.abs(r - t.y) < 1e-10 && (o = 1), r = t.y, _ += 1;
  while (o === 0 && _ < 15);
  return _ >= 15 ? null : t;
}
var Ve = ["Krovak", "Krovak Modified", "Krovak (North Orientated)", "Krovak Modified (North Orientated)", "krovak"];
const Ke = {
  init: He,
  forward: We,
  inverse: Qe,
  names: Ve
};
function j(t, s, a, i, e) {
  return t * e - s * Math.sin(2 * e) + a * Math.sin(4 * e) - i * Math.sin(6 * e);
}
function It(t) {
  return 1 - 0.25 * t * (1 + t / 16 * (3 + 1.25 * t));
}
function Ct(t) {
  return 0.375 * t * (1 + 0.25 * t * (1 + 0.46875 * t));
}
function Rt(t) {
  return 0.05859375 * t * t * (1 + 0.75 * t);
}
function Ot(t) {
  return t * t * t * (35 / 3072);
}
function ps(t, s, a) {
  var i = s * a;
  return t / Math.sqrt(1 - i * i);
}
function Y(t) {
  return Math.abs(t) < g ? t : t - Nt(t) * Math.PI;
}
function Ht(t, s, a, i, e) {
  var h, n;
  h = t / s;
  for (var r = 0; r < 15; r++)
    if (n = (t - (s * h - a * Math.sin(2 * h) + i * Math.sin(4 * h) - e * Math.sin(6 * h))) / (s - 2 * a * Math.cos(2 * h) + 4 * i * Math.cos(4 * h) - 6 * e * Math.cos(6 * h)), h += n, Math.abs(n) <= 1e-10)
      return h;
  return NaN;
}
function Xe() {
  this.sphere || (this.e0 = It(this.es), this.e1 = Ct(this.es), this.e2 = Rt(this.es), this.e3 = Ot(this.es), this.ml0 = this.a * j(this.e0, this.e1, this.e2, this.e3, this.lat0));
}
function Je(t) {
  var s, a, i = t.x, e = t.y;
  if (i = y(i - this.long0, this.over), this.sphere)
    s = this.a * Math.asin(Math.cos(e) * Math.sin(i)), a = this.a * (Math.atan2(Math.tan(e), Math.cos(i)) - this.lat0);
  else {
    var h = Math.sin(e), n = Math.cos(e), r = ps(this.a, this.e, h), o = Math.tan(e) * Math.tan(e), l = i * Math.cos(e), _ = l * l, c = this.es * n * n / (1 - this.es), M = this.a * j(this.e0, this.e1, this.e2, this.e3, e);
    s = r * l * (1 - _ * o * (1 / 6 - (8 - o + 8 * c) * _ / 120)), a = M - this.ml0 + r * h / n * _ * (0.5 + (5 - o + 6 * c) * _ / 24);
  }
  return t.x = s + this.x0, t.y = a + this.y0, t;
}
function Ze(t) {
  t.x -= this.x0, t.y -= this.y0;
  var s = t.x / this.a, a = t.y / this.a, i, e;
  if (this.sphere) {
    var h = a + this.lat0;
    i = Math.asin(Math.sin(h) * Math.cos(s)), e = Math.atan2(Math.tan(s), Math.cos(h));
  } else {
    var n = this.ml0 / this.a + a, r = Ht(n, this.e0, this.e1, this.e2, this.e3);
    if (Math.abs(Math.abs(r) - g) <= p)
      return t.x = this.long0, t.y = g, a < 0 && (t.y *= -1), t;
    var o = ps(this.a, this.e, Math.sin(r)), l = o * o * o / this.a / this.a * (1 - this.es), _ = Math.pow(Math.tan(r), 2), c = s * this.a / o, M = c * c;
    i = r - o * Math.tan(r) / l * c * c * (0.5 - (1 + 3 * _) * c * c / 24), e = c * (1 - M * (_ / 3 + (1 + 3 * _) * _ * M / 15)) / Math.cos(r);
  }
  return t.x = y(e + this.long0, this.over), t.y = Y(i), t;
}
var Ye = ["Cassini", "Cassini_Soldner", "cass"];
const $e = {
  init: Xe,
  forward: Je,
  inverse: Ze,
  names: Ye
};
function W(t, s) {
  var a;
  return t > 1e-7 ? (a = t * s, (1 - t * t) * (s / (1 - a * a) - 0.5 / t * Math.log((1 - a) / (1 + a)))) : 2 * s;
}
var th = 0.3333333333333333, sh = 0.17222222222222222, ah = 0.10257936507936508, ih = 0.06388888888888888, eh = 0.0664021164021164, hh = 0.016415012942191543;
function ua(t) {
  var s, a = [];
  return a[0] = t * th, s = t * t, a[0] += s * sh, a[1] = s * ih, s *= t, a[0] += s * ah, a[1] += s * eh, a[2] = s * hh, a;
}
function _a(t, s) {
  var a = t + t;
  return t + s[0] * Math.sin(a) + s[1] * Math.sin(a + a) + s[2] * Math.sin(a + a + a);
}
var es = 1, hs = 2, rs = 3, Ut = 4;
function rh() {
  var t = Math.abs(this.lat0);
  if (Math.abs(t - g) < p ? this.mode = this.lat0 < 0 ? es : hs : Math.abs(t) < p ? this.mode = rs : this.mode = Ut, this.es > 0) {
    var s;
    switch (this.qp = W(this.e, 1), this.mmf = 0.5 / (1 - this.es), this.apa = ua(this.es), this.mode) {
      case hs:
        this.dd = 1;
        break;
      case es:
        this.dd = 1;
        break;
      case rs:
        this.rq = Math.sqrt(0.5 * this.qp), this.dd = 1 / this.rq, this.xmf = 1, this.ymf = 0.5 * this.qp;
        break;
      case Ut:
        this.rq = Math.sqrt(0.5 * this.qp), s = Math.sin(this.lat0), this.sinb1 = W(this.e, s) / this.qp, this.cosb1 = Math.sqrt(1 - this.sinb1 * this.sinb1), this.dd = Math.cos(this.lat0) / (Math.sqrt(1 - this.es * s * s) * this.rq * this.cosb1), this.ymf = (this.xmf = this.rq) / this.dd, this.xmf *= this.dd;
        break;
    }
  } else
    this.mode === Ut && (this.sinph0 = Math.sin(this.lat0), this.cosph0 = Math.cos(this.lat0));
}
function nh(t) {
  var s, a, i, e, h, n, r, o, l, _, c = t.x, M = t.y;
  if (c = y(c - this.long0, this.over), this.sphere) {
    if (h = Math.sin(M), _ = Math.cos(M), i = Math.cos(c), this.mode === this.OBLIQ || this.mode === this.EQUIT) {
      if (a = this.mode === this.EQUIT ? 1 + _ * i : 1 + this.sinph0 * h + this.cosph0 * _ * i, a <= p)
        return null;
      a = Math.sqrt(2 / a), s = a * _ * Math.sin(c), a *= this.mode === this.EQUIT ? h : this.cosph0 * h - this.sinph0 * _ * i;
    } else if (this.mode === this.N_POLE || this.mode === this.S_POLE) {
      if (this.mode === this.N_POLE && (i = -i), Math.abs(M + this.lat0) < p)
        return null;
      a = P - M * 0.5, a = 2 * (this.mode === this.S_POLE ? Math.cos(a) : Math.sin(a)), s = a * Math.sin(c), a *= i;
    }
  } else {
    switch (r = 0, o = 0, l = 0, i = Math.cos(c), e = Math.sin(c), h = Math.sin(M), n = W(this.e, h), (this.mode === this.OBLIQ || this.mode === this.EQUIT) && (r = n / this.qp, o = Math.sqrt(1 - r * r)), this.mode) {
      case this.OBLIQ:
        l = 1 + this.sinb1 * r + this.cosb1 * o * i;
        break;
      case this.EQUIT:
        l = 1 + o * i;
        break;
      case this.N_POLE:
        l = g + M, n = this.qp - n;
        break;
      case this.S_POLE:
        l = M - g, n = this.qp + n;
        break;
    }
    if (Math.abs(l) < p)
      return null;
    switch (this.mode) {
      case this.OBLIQ:
      case this.EQUIT:
        l = Math.sqrt(2 / l), this.mode === this.OBLIQ ? a = this.ymf * l * (this.cosb1 * r - this.sinb1 * o * i) : a = (l = Math.sqrt(2 / (1 + o * i))) * r * this.ymf, s = this.xmf * l * o * e;
        break;
      case this.N_POLE:
      case this.S_POLE:
        n >= 0 ? (s = (l = Math.sqrt(n)) * e, a = i * (this.mode === this.S_POLE ? l : -l)) : s = a = 0;
        break;
    }
  }
  return t.x = this.a * s + this.x0, t.y = this.a * a + this.y0, t;
}
function oh(t) {
  t.x -= this.x0, t.y -= this.y0;
  var s = t.x / this.a, a = t.y / this.a, i, e, h, n, r, o, l;
  if (this.sphere) {
    var _ = 0, c, M = 0;
    if (c = Math.sqrt(s * s + a * a), e = c * 0.5, e > 1)
      return null;
    switch (e = 2 * Math.asin(e), (this.mode === this.OBLIQ || this.mode === this.EQUIT) && (M = Math.sin(e), _ = Math.cos(e)), this.mode) {
      case this.EQUIT:
        e = Math.abs(c) <= p ? 0 : Math.asin(a * M / c), s *= M, a = _ * c;
        break;
      case this.OBLIQ:
        e = Math.abs(c) <= p ? this.lat0 : Math.asin(_ * this.sinph0 + a * M * this.cosph0 / c), s *= M * this.cosph0, a = (_ - Math.sin(e) * this.sinph0) * c;
        break;
      case this.N_POLE:
        a = -a, e = g - e;
        break;
      case this.S_POLE:
        e -= g;
        break;
    }
    i = a === 0 && (this.mode === this.EQUIT || this.mode === this.OBLIQ) ? 0 : Math.atan2(s, a);
  } else {
    if (l = 0, this.mode === this.OBLIQ || this.mode === this.EQUIT) {
      if (s /= this.dd, a *= this.dd, o = Math.sqrt(s * s + a * a), o < p)
        return t.x = this.long0, t.y = this.lat0, t;
      n = 2 * Math.asin(0.5 * o / this.rq), h = Math.cos(n), s *= n = Math.sin(n), this.mode === this.OBLIQ ? (l = h * this.sinb1 + a * n * this.cosb1 / o, r = this.qp * l, a = o * this.cosb1 * h - a * this.sinb1 * n) : (l = a * n / o, r = this.qp * l, a = o * h);
    } else if (this.mode === this.N_POLE || this.mode === this.S_POLE) {
      if (this.mode === this.N_POLE && (a = -a), r = s * s + a * a, !r)
        return t.x = this.long0, t.y = this.lat0, t;
      l = 1 - r / this.qp, this.mode === this.S_POLE && (l = -l);
    }
    i = Math.atan2(s, a), e = _a(Math.asin(l), this.apa);
  }
  return t.x = y(this.long0 + i, this.over), t.y = e, t;
}
var lh = ["Lambert Azimuthal Equal Area", "Lambert_Azimuthal_Equal_Area", "laea"];
const ch = {
  init: rh,
  forward: nh,
  inverse: oh,
  names: lh,
  S_POLE: es,
  N_POLE: hs,
  EQUIT: rs,
  OBLIQ: Ut
};
function Z(t) {
  return Math.abs(t) > 1 && (t = t > 1 ? 1 : -1), Math.asin(t);
}
function uh() {
  Math.abs(this.lat1 + this.lat2) < p || (this.temp = this.b / this.a, this.es = 1 - Math.pow(this.temp, 2), this.e3 = Math.sqrt(this.es), this.sin_po = Math.sin(this.lat1), this.cos_po = Math.cos(this.lat1), this.t1 = this.sin_po, this.con = this.sin_po, this.ms1 = Q(this.e3, this.sin_po, this.cos_po), this.qs1 = W(this.e3, this.sin_po), this.sin_po = Math.sin(this.lat2), this.cos_po = Math.cos(this.lat2), this.t2 = this.sin_po, this.ms2 = Q(this.e3, this.sin_po, this.cos_po), this.qs2 = W(this.e3, this.sin_po), this.sin_po = Math.sin(this.lat0), this.cos_po = Math.cos(this.lat0), this.t3 = this.sin_po, this.qs0 = W(this.e3, this.sin_po), Math.abs(this.lat1 - this.lat2) > p ? this.ns0 = (this.ms1 * this.ms1 - this.ms2 * this.ms2) / (this.qs2 - this.qs1) : this.ns0 = this.con, this.c = this.ms1 * this.ms1 + this.ns0 * this.qs1, this.rh = this.a * Math.sqrt(this.c - this.ns0 * this.qs0) / this.ns0);
}
function _h(t) {
  var s = t.x, a = t.y;
  this.sin_phi = Math.sin(a), this.cos_phi = Math.cos(a);
  var i = W(this.e3, this.sin_phi), e = this.a * Math.sqrt(this.c - this.ns0 * i) / this.ns0, h = this.ns0 * y(s - this.long0, this.over), n = e * Math.sin(h) + this.x0, r = this.rh - e * Math.cos(h) + this.y0;
  return t.x = n, t.y = r, t;
}
function Mh(t) {
  var s, a, i, e, h, n;
  return t.x -= this.x0, t.y = this.rh - t.y + this.y0, this.ns0 >= 0 ? (s = Math.sqrt(t.x * t.x + t.y * t.y), i = 1) : (s = -Math.sqrt(t.x * t.x + t.y * t.y), i = -1), e = 0, s !== 0 && (e = Math.atan2(i * t.x, i * t.y)), i = s * this.ns0 / this.a, this.sphere ? n = Math.asin((this.c - i * i) / (2 * this.ns0)) : (a = (this.c - i * i) / this.ns0, n = this.phi1z(this.e3, a)), h = y(e / this.ns0 + this.long0, this.over), t.x = h, t.y = n, t;
}
function dh(t, s) {
  var a, i, e, h, n, r = Z(0.5 * s);
  if (t < p)
    return r;
  for (var o = t * t, l = 1; l <= 25; l++)
    if (a = Math.sin(r), i = Math.cos(r), e = t * a, h = 1 - e * e, n = 0.5 * h * h / i * (s / (1 - o) - a / h + 0.5 / t * Math.log((1 - e) / (1 + e))), r = r + n, Math.abs(n) <= 1e-7)
      return r;
  return null;
}
var fh = ["Albers_Conic_Equal_Area", "Albers_Equal_Area", "Albers", "aea"];
const gh = {
  init: uh,
  forward: _h,
  inverse: Mh,
  names: fh,
  phi1z: dh
};
function mh() {
  this.sin_p14 = Math.sin(this.lat0), this.cos_p14 = Math.cos(this.lat0), this.infinity_dist = 1e3 * this.a, this.rc = 1;
}
function ph(t) {
  var s, a, i, e, h, n, r, o, l = t.x, _ = t.y;
  return i = y(l - this.long0, this.over), s = Math.sin(_), a = Math.cos(_), e = Math.cos(i), n = this.sin_p14 * s + this.cos_p14 * a * e, h = 1, n > 0 || Math.abs(n) <= p ? (r = this.x0 + this.a * h * a * Math.sin(i) / n, o = this.y0 + this.a * h * (this.cos_p14 * s - this.sin_p14 * a * e) / n) : (r = this.x0 + this.infinity_dist * a * Math.sin(i), o = this.y0 + this.infinity_dist * (this.cos_p14 * s - this.sin_p14 * a * e)), t.x = r, t.y = o, t;
}
function yh(t) {
  var s, a, i, e, h, n;
  return t.x = (t.x - this.x0) / this.a, t.y = (t.y - this.y0) / this.a, t.x /= this.k0, t.y /= this.k0, (s = Math.sqrt(t.x * t.x + t.y * t.y)) ? (e = Math.atan2(s, this.rc), a = Math.sin(e), i = Math.cos(e), n = Z(i * this.sin_p14 + t.y * a * this.cos_p14 / s), h = Math.atan2(t.x * a, s * this.cos_p14 * i - t.y * this.sin_p14 * a), h = y(this.long0 + h, this.over)) : (n = this.phic0, h = 0), t.x = h, t.y = n, t;
}
var wh = ["gnom"];
const Eh = {
  init: mh,
  forward: ph,
  inverse: yh,
  names: wh
};
function vh(t, s) {
  var a = 1 - (1 - t * t) / (2 * t) * Math.log((1 - t) / (1 + t));
  if (Math.abs(Math.abs(s) - a) < 1e-6)
    return s < 0 ? -1 * g : g;
  for (var i = Math.asin(0.5 * s), e, h, n, r, o = 0; o < 30; o++)
    if (h = Math.sin(i), n = Math.cos(i), r = t * h, e = Math.pow(1 - r * r, 2) / (2 * n) * (s / (1 - t * t) - h / (1 - r * r) + 0.5 / t * Math.log((1 - r) / (1 + r))), i += e, Math.abs(e) <= 1e-10)
      return i;
  return NaN;
}
function Sh() {
  this.sphere || (this.k0 = Q(this.e, Math.sin(this.lat_ts), Math.cos(this.lat_ts)));
}
function xh(t) {
  var s = t.x, a = t.y, i, e, h = y(s - this.long0, this.over);
  if (this.sphere)
    i = this.x0 + this.a * h * Math.cos(this.lat_ts), e = this.y0 + this.a * Math.sin(a) / Math.cos(this.lat_ts);
  else {
    var n = W(this.e, Math.sin(a));
    i = this.x0 + this.a * this.k0 * h, e = this.y0 + this.a * n * 0.5 / this.k0;
  }
  return t.x = i, t.y = e, t;
}
function Gh(t) {
  t.x -= this.x0, t.y -= this.y0;
  var s, a;
  return this.sphere ? (s = y(this.long0 + t.x / this.a / Math.cos(this.lat_ts), this.over), a = Math.asin(t.y / this.a * Math.cos(this.lat_ts))) : (a = vh(this.e, 2 * t.y * this.k0 / this.a), s = y(this.long0 + t.x / (this.a * this.k0), this.over)), t.x = s, t.y = a, t;
}
var Ph = ["cea"];
const bh = {
  init: Sh,
  forward: xh,
  inverse: Gh,
  names: Ph
};
function Ah() {
  this.x0 = this.x0 || 0, this.y0 = this.y0 || 0, this.lat0 = this.lat0 || 0, this.long0 = this.long0 || 0, this.lat_ts = this.lat_ts || 0, this.title = this.title || "Equidistant Cylindrical (Plate Carre)", this.rc = Math.cos(this.lat_ts);
}
function Nh(t) {
  var s = t.x, a = t.y, i = y(s - this.long0, this.over), e = Y(a - this.lat0);
  return t.x = this.x0 + this.a * i * this.rc, t.y = this.y0 + this.a * e, t;
}
function Ih(t) {
  var s = t.x, a = t.y;
  return t.x = y(this.long0 + (s - this.x0) / (this.a * this.rc), this.over), t.y = Y(this.lat0 + (a - this.y0) / this.a), t;
}
var Ch = ["Equirectangular", "Equidistant_Cylindrical", "Equidistant_Cylindrical_Spherical", "eqc"];
const Rh = {
  init: Ah,
  forward: Nh,
  inverse: Ih,
  names: Ch
};
var Fs = 20;
function Oh() {
  this.temp = this.b / this.a, this.es = 1 - Math.pow(this.temp, 2), this.e = Math.sqrt(this.es), this.e0 = It(this.es), this.e1 = Ct(this.es), this.e2 = Rt(this.es), this.e3 = Ot(this.es), this.ml0 = this.a * j(this.e0, this.e1, this.e2, this.e3, this.lat0);
}
function kh(t) {
  var s = t.x, a = t.y, i, e, h, n = y(s - this.long0, this.over);
  if (h = n * Math.sin(a), this.sphere)
    Math.abs(a) <= p ? (i = this.a * n, e = -1 * this.a * this.lat0) : (i = this.a * Math.sin(h) / Math.tan(a), e = this.a * (Y(a - this.lat0) + (1 - Math.cos(h)) / Math.tan(a)));
  else if (Math.abs(a) <= p)
    i = this.a * n, e = -1 * this.ml0;
  else {
    var r = ps(this.a, this.e, Math.sin(a)) / Math.tan(a);
    i = r * Math.sin(h), e = this.a * j(this.e0, this.e1, this.e2, this.e3, a) - this.ml0 + r * (1 - Math.cos(h));
  }
  return t.x = i + this.x0, t.y = e + this.y0, t;
}
function Th(t) {
  var s, a, i, e, h, n, r, o, l;
  if (i = t.x - this.x0, e = t.y - this.y0, this.sphere)
    if (Math.abs(e + this.a * this.lat0) <= p)
      s = y(i / this.a + this.long0, this.over), a = 0;
    else {
      n = this.lat0 + e / this.a, r = i * i / this.a / this.a + n * n, o = n;
      var _;
      for (h = Fs; h; --h)
        if (_ = Math.tan(o), l = -1 * (n * (o * _ + 1) - o - 0.5 * (o * o + r) * _) / ((o - n) / _ - 1), o += l, Math.abs(l) <= p) {
          a = o;
          break;
        }
      s = y(this.long0 + Math.asin(i * Math.tan(o) / this.a) / Math.sin(a), this.over);
    }
  else if (Math.abs(e + this.ml0) <= p)
    a = 0, s = y(this.long0 + i / this.a, this.over);
  else {
    n = (this.ml0 + e) / this.a, r = i * i / this.a / this.a + n * n, o = n;
    var c, M, f, d, u;
    for (h = Fs; h; --h)
      if (u = this.e * Math.sin(o), c = Math.sqrt(1 - u * u) * Math.tan(o), M = this.a * j(this.e0, this.e1, this.e2, this.e3, o), f = this.e0 - 2 * this.e1 * Math.cos(2 * o) + 4 * this.e2 * Math.cos(4 * o) - 6 * this.e3 * Math.cos(6 * o), d = M / this.a, l = (n * (c * d + 1) - d - 0.5 * c * (d * d + r)) / (this.es * Math.sin(2 * o) * (d * d + r - 2 * n * d) / (4 * c) + (n - d) * (c * f - 2 / Math.sin(2 * o)) - f), o -= l, Math.abs(l) <= p) {
        a = o;
        break;
      }
    c = Math.sqrt(1 - this.es * Math.pow(Math.sin(a), 2)) * Math.tan(a), s = y(this.long0 + Math.asin(i * c / this.a) / Math.sin(a), this.over);
  }
  return t.x = s, t.y = a, t;
}
var jh = ["Polyconic", "American_Polyconic", "poly"];
const Lh = {
  init: Oh,
  forward: kh,
  inverse: Th,
  names: jh
};
var qh = 1;
function Fh() {
  this.A = [], this.A[1] = 0.6399175073, this.A[2] = -0.1358797613, this.A[3] = 0.063294409, this.A[4] = -0.02526853, this.A[5] = 0.0117879, this.A[6] = -55161e-7, this.A[7] = 26906e-7, this.A[8] = -1333e-6, this.A[9] = 67e-5, this.A[10] = -34e-5, this.B_re = [], this.B_im = [], this.B_re[1] = 0.7557853228, this.B_im[1] = 0, this.B_re[2] = 0.249204646, this.B_im[2] = 3371507e-9, this.B_re[3] = -1541739e-9, this.B_im[3] = 0.04105856, this.B_re[4] = -0.10162907, this.B_im[4] = 0.01727609, this.B_re[5] = -0.26623489, this.B_im[5] = -0.36249218, this.B_re[6] = -0.6870983, this.B_im[6] = -1.1651967, this.C_re = [], this.C_im = [], this.C_re[1] = 1.3231270439, this.C_im[1] = 0, this.C_re[2] = -0.577245789, this.C_im[2] = -7809598e-9, this.C_re[3] = 0.508307513, this.C_im[3] = -0.112208952, this.C_re[4] = -0.15094762, this.C_im[4] = 0.18200602, this.C_re[5] = 1.01418179, this.C_im[5] = 1.64497696, this.C_re[6] = 1.9660549, this.C_im[6] = 2.5127645, this.D = [], this.D[1] = 1.5627014243, this.D[2] = 0.5185406398, this.D[3] = -0.03333098, this.D[4] = -0.1052906, this.D[5] = -0.0368594, this.D[6] = 7317e-6, this.D[7] = 0.0122, this.D[8] = 394e-5, this.D[9] = -13e-4;
}
function Uh(t) {
  var s, a = t.x, i = t.y, e = i - this.lat0, h = a - this.long0, n = e / pt * 1e-5, r = h, o = 1, l = 0;
  for (s = 1; s <= 10; s++)
    o = o * n, l = l + this.A[s] * o;
  var _ = l, c = r, M = 1, f = 0, d, u, m = 0, w = 0;
  for (s = 1; s <= 6; s++)
    d = M * _ - f * c, u = f * _ + M * c, M = d, f = u, m = m + this.B_re[s] * M - this.B_im[s] * f, w = w + this.B_im[s] * M + this.B_re[s] * f;
  return t.x = w * this.a + this.x0, t.y = m * this.a + this.y0, t;
}
function Dh(t) {
  var s, a = t.x, i = t.y, e = a - this.x0, h = i - this.y0, n = h / this.a, r = e / this.a, o = 1, l = 0, _, c, M = 0, f = 0;
  for (s = 1; s <= 6; s++)
    _ = o * n - l * r, c = l * n + o * r, o = _, l = c, M = M + this.C_re[s] * o - this.C_im[s] * l, f = f + this.C_im[s] * o + this.C_re[s] * l;
  for (var d = 0; d < this.iterations; d++) {
    var u = M, m = f, w, E, v = n, S = r;
    for (s = 2; s <= 6; s++)
      w = u * M - m * f, E = m * M + u * f, u = w, m = E, v = v + (s - 1) * (this.B_re[s] * u - this.B_im[s] * m), S = S + (s - 1) * (this.B_im[s] * u + this.B_re[s] * m);
    u = 1, m = 0;
    var x = this.B_re[1], G = this.B_im[1];
    for (s = 2; s <= 6; s++)
      w = u * M - m * f, E = m * M + u * f, u = w, m = E, x = x + s * (this.B_re[s] * u - this.B_im[s] * m), G = G + s * (this.B_im[s] * u + this.B_re[s] * m);
    var A = x * x + G * G;
    M = (v * x + S * G) / A, f = (S * x - v * G) / A;
  }
  var k = M, R = f, K = 1, D = 0;
  for (s = 1; s <= 9; s++)
    K = K * k, D = D + this.D[s] * K;
  var at = this.lat0 + D * pt * 1e5, it = this.long0 + R;
  return t.x = it, t.y = at, t;
}
var zh = ["New_Zealand_Map_Grid", "nzmg"];
const Bh = {
  init: Fh,
  forward: Uh,
  inverse: Dh,
  names: zh,
  iterations: qh
};
function Hh() {
}
function Wh(t) {
  var s = t.x, a = t.y, i = y(s - this.long0, this.over), e = this.x0 + this.a * i, h = this.y0 + this.a * Math.log(Math.tan(Math.PI / 4 + a / 2.5)) * 1.25;
  return t.x = e, t.y = h, t;
}
function Qh(t) {
  t.x -= this.x0, t.y -= this.y0;
  var s = y(this.long0 + t.x / this.a, this.over), a = 2.5 * (Math.atan(Math.exp(0.8 * t.y / this.a)) - Math.PI / 4);
  return t.x = s, t.y = a, t;
}
var Vh = ["Miller_Cylindrical", "mill"];
const Kh = {
  init: Hh,
  forward: Wh,
  inverse: Qh,
  names: Vh
};
var Xh = 20;
function Jh() {
  this.long0 = this.long0 || 0, this.sphere ? (this.n = 1, this.m = 0, this.es = 0, this.C_y = Math.sqrt((this.m + 1) / this.n), this.C_x = this.C_y / (this.m + 1)) : this.en = _s(this.es);
}
function Ma(t) {
  var s, a, i = t.x, e = t.y;
  if (i = y(i - this.long0, this.over), this.sphere) {
    if (!this.m)
      e = this.n !== 1 ? Math.asin(this.n * Math.sin(e)) : e;
    else
      for (var h = this.n * Math.sin(e), n = Xh; n; --n) {
        var r = (this.m * e + Math.sin(e) - h) / (this.m + Math.cos(e));
        if (e -= r, Math.abs(r) < p)
          break;
      }
    s = this.a * this.C_x * i * (this.m + Math.cos(e)), a = this.a * this.C_y * e;
  } else {
    var o = Math.sin(e), l = Math.cos(e);
    a = this.a * Mt(e, o, l, this.en), s = this.a * i * l / Math.sqrt(1 - this.es * o * o);
  }
  return t.x = s, t.y = a, t;
}
function da(t) {
  var s, a, i, e;
  return t.x -= this.x0, i = t.x / this.a, t.y -= this.y0, s = t.y / this.a, this.sphere ? (s /= this.C_y, i = i / (this.C_x * (this.m + Math.cos(s))), this.m ? s = Z((this.m * s + Math.sin(s)) / this.n) : this.n !== 1 && (s = Z(Math.sin(s) / this.n)), i = y(i + this.long0, this.over), s = Y(s)) : (s = Ms(t.y / this.a, this.es, this.en), e = Math.abs(s), e < g ? (e = Math.sin(s), a = this.long0 + t.x * Math.sqrt(1 - this.es * e * e) / (this.a * Math.cos(s)), i = y(a, this.over)) : e - p < g && (i = this.long0)), t.x = i, t.y = s, t;
}
var Zh = ["Sinusoidal", "sinu"];
const Yh = {
  init: Jh,
  forward: Ma,
  inverse: da,
  names: Zh
};
function $h() {
  this.sphere = !0, this.b = this.a, this.m = 1, this.n = 2.5707963267948966, this.es = 0, this.C_y = Math.sqrt((this.m + 1) / this.n), this.C_x = this.C_y / (this.m + 1);
}
var tr = Ma, sr = da, ar = ["Eckert_VI", "eck6"];
const ir = {
  init: $h,
  forward: tr,
  inverse: sr,
  names: ar
};
function er() {
  this.x0 = this.x0 !== void 0 ? this.x0 : 0, this.y0 = this.y0 !== void 0 ? this.y0 : 0, this.long0 = this.long0 !== void 0 ? this.long0 : 0;
}
function hr(t) {
  for (var s = t.x, a = t.y, i = y(s - this.long0, this.over), e = a, h = Math.PI * Math.sin(a); ; ) {
    var n = -(e + Math.sin(e) - h) / (1 + Math.cos(e));
    if (e += n, Math.abs(n) < p)
      break;
  }
  e /= 2, Math.PI / 2 - Math.abs(a) < p && (i = 0);
  var r = 0.900316316158 * this.a * i * Math.cos(e) + this.x0, o = 1.4142135623731 * this.a * Math.sin(e) + this.y0;
  return t.x = r, t.y = o, t;
}
function rr(t) {
  var s, a;
  t.x -= this.x0, t.y -= this.y0, a = t.y / (1.4142135623731 * this.a), Math.abs(a) > 0.999999999999 && (a = 0.999999999999), s = Math.asin(a);
  var i = y(this.long0 + t.x / (0.900316316158 * this.a * Math.cos(s)), this.over);
  i < -Math.PI && (i = -Math.PI), i > Math.PI && (i = Math.PI), a = (2 * s + Math.sin(2 * s)) / Math.PI, Math.abs(a) > 1 && (a = 1);
  var e = Math.asin(a);
  return t.x = i, t.y = e, t;
}
var nr = ["Mollweide", "moll"];
const or = {
  init: er,
  forward: hr,
  inverse: rr,
  names: nr
};
function lr() {
  Math.abs(this.lat1 + this.lat2) < p || (this.lat2 = this.lat2 || this.lat1, this.temp = this.b / this.a, this.es = 1 - Math.pow(this.temp, 2), this.e = Math.sqrt(this.es), this.e0 = It(this.es), this.e1 = Ct(this.es), this.e2 = Rt(this.es), this.e3 = Ot(this.es), this.sin_phi = Math.sin(this.lat1), this.cos_phi = Math.cos(this.lat1), this.ms1 = Q(this.e, this.sin_phi, this.cos_phi), this.ml1 = j(this.e0, this.e1, this.e2, this.e3, this.lat1), Math.abs(this.lat1 - this.lat2) < p ? this.ns = this.sin_phi : (this.sin_phi = Math.sin(this.lat2), this.cos_phi = Math.cos(this.lat2), this.ms2 = Q(this.e, this.sin_phi, this.cos_phi), this.ml2 = j(this.e0, this.e1, this.e2, this.e3, this.lat2), this.ns = (this.ms1 - this.ms2) / (this.ml2 - this.ml1)), this.g = this.ml1 + this.ms1 / this.ns, this.ml0 = j(this.e0, this.e1, this.e2, this.e3, this.lat0), this.rh = this.a * (this.g - this.ml0));
}
function cr(t) {
  var s = t.x, a = t.y, i;
  if (this.sphere)
    i = this.a * (this.g - a);
  else {
    var e = j(this.e0, this.e1, this.e2, this.e3, a);
    i = this.a * (this.g - e);
  }
  var h = this.ns * y(s - this.long0, this.over), n = this.x0 + i * Math.sin(h), r = this.y0 + this.rh - i * Math.cos(h);
  return t.x = n, t.y = r, t;
}
function ur(t) {
  t.x -= this.x0, t.y = this.rh - t.y + this.y0;
  var s, a, i, e;
  this.ns >= 0 ? (a = Math.sqrt(t.x * t.x + t.y * t.y), s = 1) : (a = -Math.sqrt(t.x * t.x + t.y * t.y), s = -1);
  var h = 0;
  if (a !== 0 && (h = Math.atan2(s * t.x, s * t.y)), this.sphere)
    return e = y(this.long0 + h / this.ns, this.over), i = Y(this.g - a / this.a), t.x = e, t.y = i, t;
  var n = this.g - a / this.a;
  return i = Ht(n, this.e0, this.e1, this.e2, this.e3), e = y(this.long0 + h / this.ns, this.over), t.x = e, t.y = i, t;
}
var _r = ["Equidistant_Conic", "eqdc"];
const Mr = {
  init: lr,
  forward: cr,
  inverse: ur,
  names: _r
};
function dr() {
  this.R = this.a;
}
function fr(t) {
  var s = t.x, a = t.y, i = y(s - this.long0, this.over), e, h;
  if (Math.abs(a) <= p)
    return e = this.x0 + this.R * i, h = this.y0, t.x = e, t.y = h, t;
  var n = Z(2 * Math.abs(a / Math.PI));
  if (Math.abs(i) <= p || Math.abs(Math.abs(a) - g) <= p)
    return e = this.x0, a >= 0 ? h = this.y0 + Math.PI * this.R * Math.tan(0.5 * n) : h = this.y0 + Math.PI * this.R * -Math.tan(0.5 * n), t.x = e, t.y = h, t;
  var r = 0.5 * Math.abs(Math.PI / i - i / Math.PI), o = r * r, l = Math.sin(n), _ = Math.cos(n), c = _ / (l + _ - 1), M = c * c, f = c * (2 / l - 1), d = f * f, u = Math.PI * this.R * (r * (c - d) + Math.sqrt(o * (c - d) * (c - d) - (d + o) * (M - d))) / (d + o);
  i < 0 && (u = -u), e = this.x0 + u;
  var m = o + c;
  return u = Math.PI * this.R * (f * m - r * Math.sqrt((d + o) * (o + 1) - m * m)) / (d + o), a >= 0 ? h = this.y0 + u : h = this.y0 - u, t.x = e, t.y = h, t;
}
function gr(t) {
  var s, a, i, e, h, n, r, o, l, _, c, M, f;
  return t.x -= this.x0, t.y -= this.y0, c = Math.PI * this.R, i = t.x / c, e = t.y / c, h = i * i + e * e, n = -Math.abs(e) * (1 + h), r = n - 2 * e * e + i * i, o = -2 * n + 1 + 2 * e * e + h * h, f = e * e / o + (2 * r * r * r / o / o / o - 9 * n * r / o / o) / 27, l = (n - r * r / 3 / o) / o, _ = 2 * Math.sqrt(-l / 3), c = 3 * f / l / _, Math.abs(c) > 1 && (c >= 0 ? c = 1 : c = -1), M = Math.acos(c) / 3, t.y >= 0 ? a = (-_ * Math.cos(M + Math.PI / 3) - r / 3 / o) * Math.PI : a = -(-_ * Math.cos(M + Math.PI / 3) - r / 3 / o) * Math.PI, Math.abs(i) < p ? s = this.long0 : s = y(this.long0 + Math.PI * (h - 1 + Math.sqrt(1 + 2 * (i * i - e * e) + h * h)) / 2 / i, this.over), t.x = s, t.y = a, t;
}
var mr = ["Van_der_Grinten_I", "VanDerGrinten", "Van_der_Grinten", "vandg"];
const pr = {
  init: dr,
  forward: fr,
  inverse: gr,
  names: mr
};
function yr(t, s, a, i, e, h) {
  const n = i - s, r = Math.atan((1 - h) * Math.tan(t)), o = Math.atan((1 - h) * Math.tan(a)), l = Math.sin(r), _ = Math.cos(r), c = Math.sin(o), M = Math.cos(o);
  let f = n, d, u = 100, m, w, E, v, S, x, G, A, k, R, K, D, at, it;
  do {
    if (m = Math.sin(f), w = Math.cos(f), E = Math.sqrt(
      M * m * (M * m) + (_ * c - l * M * w) * (_ * c - l * M * w)
    ), E === 0)
      return { azi1: 0, s12: 0 };
    v = l * c + _ * M * w, S = Math.atan2(E, v), x = _ * M * m / E, G = 1 - x * x, A = G !== 0 ? v - 2 * l * c / G : 0, k = h / 16 * G * (4 + h * (4 - 3 * G)), d = f, f = n + (1 - k) * h * x * (S + k * E * (A + k * v * (-1 + 2 * A * A)));
  } while (Math.abs(f - d) > 1e-12 && --u > 0);
  return u === 0 ? { azi1: NaN, s12: NaN } : (R = G * (e * e - e * (1 - h) * (e * (1 - h))) / (e * (1 - h) * (e * (1 - h))), K = 1 + R / 16384 * (4096 + R * (-768 + R * (320 - 175 * R))), D = R / 1024 * (256 + R * (-128 + R * (74 - 47 * R))), at = D * E * (A + D / 4 * (v * (-1 + 2 * A * A) - D / 6 * A * (-3 + 4 * E * E) * (-3 + 4 * A * A))), it = e * (1 - h) * K * (S - at), { azi1: Math.atan2(M * m, _ * c - l * M * w), s12: it });
}
function wr(t, s, a, i, e, h) {
  const n = Math.atan((1 - h) * Math.tan(t)), r = Math.sin(n), o = Math.cos(n), l = Math.sin(a), _ = Math.cos(a), c = Math.atan2(r, o * _), M = o * l, f = 1 - M * M, d = f * (e * e - e * (1 - h) * (e * (1 - h))) / (e * (1 - h) * (e * (1 - h))), u = 1 + d / 16384 * (4096 + d * (-768 + d * (320 - 175 * d))), m = d / 1024 * (256 + d * (-128 + d * (74 - 47 * d)));
  let w = i / (e * (1 - h) * u), E, v = 100, S, x, G, A;
  do
    S = Math.cos(2 * c + w), x = Math.sin(w), G = Math.cos(w), A = m * x * (S + m / 4 * (G * (-1 + 2 * S * S) - m / 6 * S * (-3 + 4 * x * x) * (-3 + 4 * S * S))), E = w, w = i / (e * (1 - h) * u) + A;
  while (Math.abs(w - E) > 1e-12 && --v > 0);
  if (v === 0)
    return { lat2: NaN, lon2: NaN };
  const k = r * x - o * G * _, R = Math.atan2(
    r * G + o * x * _,
    (1 - h) * Math.sqrt(M * M + k * k)
  ), K = Math.atan2(
    x * l,
    o * G - r * x * _
  ), D = h / 16 * f * (4 + h * (4 - 3 * f)), at = K - (1 - D) * h * M * (w + D * x * (S + D * G * (-1 + 2 * S * S))), it = s + at;
  return { lat2: R, lon2: it };
}
function Er() {
  this.sin_p12 = Math.sin(this.lat0), this.cos_p12 = Math.cos(this.lat0), this.x0 = this.x0 || 0, this.y0 = this.y0 || 0, this.long0 = this.long0 || 0, this.f = this.es / (1 + Math.sqrt(1 - this.es));
}
function vr(t) {
  var s = t.x, a = t.y, i = Math.sin(t.y), e = Math.cos(t.y), h = y(s - this.long0, this.over), n, r, o, l, _, c, M, f, d, u, m;
  return this.sphere ? Math.abs(this.sin_p12 - 1) <= p ? (t.x = this.x0 + this.a * (g - a) * Math.sin(h), t.y = this.y0 - this.a * (g - a) * Math.cos(h), t) : Math.abs(this.sin_p12 + 1) <= p ? (t.x = this.x0 + this.a * (g + a) * Math.sin(h), t.y = this.y0 + this.a * (g + a) * Math.cos(h), t) : (d = this.sin_p12 * i + this.cos_p12 * e * Math.cos(h), M = Math.acos(d), f = M ? M / Math.sin(M) : 1, t.x = this.x0 + this.a * f * e * Math.sin(h), t.y = this.y0 + this.a * f * (this.cos_p12 * i - this.sin_p12 * e * Math.cos(h)), t) : (n = It(this.es), r = Ct(this.es), o = Rt(this.es), l = Ot(this.es), Math.abs(this.sin_p12 - 1) <= p ? (_ = this.a * j(n, r, o, l, g), c = this.a * j(n, r, o, l, a), t.x = this.x0 + (_ - c) * Math.sin(h), t.y = this.y0 - (_ - c) * Math.cos(h), t) : Math.abs(this.sin_p12 + 1) <= p ? (_ = this.a * j(n, r, o, l, g), c = this.a * j(n, r, o, l, a), t.x = this.x0 + (_ + c) * Math.sin(h), t.y = this.y0 + (_ + c) * Math.cos(h), t) : Math.abs(s) < p && Math.abs(a - this.lat0) < p ? (t.x = this.x0, t.y = this.y0, t) : (u = yr(this.lat0, this.long0, a, s, this.a, this.f), m = u.azi1, t.x = this.x0 + u.s12 * Math.sin(m), t.y = this.y0 + u.s12 * Math.cos(m), t));
}
function Sr(t) {
  t.x -= this.x0, t.y -= this.y0;
  var s, a, i, e, h, n, r, o, l, _, c, M, f, d, u, m;
  return this.sphere ? (s = Math.sqrt(t.x * t.x + t.y * t.y), s > 2 * g * this.a ? void 0 : (a = s / this.a, i = Math.sin(a), e = Math.cos(a), h = this.long0, Math.abs(s) <= p ? n = this.lat0 : (n = Z(e * this.sin_p12 + t.y * i * this.cos_p12 / s), r = Math.abs(this.lat0) - g, Math.abs(r) <= p ? this.lat0 >= 0 ? h = y(this.long0 + Math.atan2(t.x, -t.y), this.over) : h = y(this.long0 - Math.atan2(-t.x, t.y), this.over) : h = y(this.long0 + Math.atan2(t.x * i, s * this.cos_p12 * e - t.y * this.sin_p12 * i), this.over)), t.x = h, t.y = n, t)) : (o = It(this.es), l = Ct(this.es), _ = Rt(this.es), c = Ot(this.es), Math.abs(this.sin_p12 - 1) <= p ? (M = this.a * j(o, l, _, c, g), s = Math.sqrt(t.x * t.x + t.y * t.y), f = M - s, n = Ht(f / this.a, o, l, _, c), h = y(this.long0 + Math.atan2(t.x, -1 * t.y), this.over), t.x = h, t.y = n, t) : Math.abs(this.sin_p12 + 1) <= p ? (M = this.a * j(o, l, _, c, g), s = Math.sqrt(t.x * t.x + t.y * t.y), f = s - M, n = Ht(f / this.a, o, l, _, c), h = y(this.long0 + Math.atan2(t.x, t.y), this.over), t.x = h, t.y = n, t) : (d = Math.atan2(t.x, t.y), u = Math.sqrt(t.x * t.x + t.y * t.y), m = wr(this.lat0, this.long0, d, u, this.a, this.f), t.x = m.lon2, t.y = m.lat2, t));
}
var xr = ["Azimuthal_Equidistant", "aeqd"];
const Gr = {
  init: Er,
  forward: vr,
  inverse: Sr,
  names: xr
};
function Pr() {
  this.sin_p14 = Math.sin(this.lat0 || 0), this.cos_p14 = Math.cos(this.lat0 || 0);
}
function br(t) {
  var s, a, i, e, h, n, r, o, l = t.x, _ = t.y;
  return i = y(l - (this.long0 || 0), this.over), s = Math.sin(_), a = Math.cos(_), e = Math.cos(i), n = this.sin_p14 * s + this.cos_p14 * a * e, h = 1, (n > 0 || Math.abs(n) <= p) && (r = (this.x0 || 0) + this.a * h * a * Math.sin(i), o = (this.y0 || 0) + this.a * h * (this.cos_p14 * s - this.sin_p14 * a * e)), t.x = r, t.y = o, t;
}
function Ar(t) {
  var s, a, i, e, h, n, r, o, l;
  return t.x -= this.x0 || 0, t.y -= this.y0 || 0, s = Math.sqrt(t.x * t.x + t.y * t.y), a = Z(s / this.a), i = Math.sin(a), e = Math.cos(a), o = this.long0 || 0, l = this.lat0 || 0, n = o, Math.abs(s) <= p ? (r = l, t.x = n, t.y = r, t) : (r = Z(e * this.sin_p14 + t.y * i * this.cos_p14 / s), h = Math.abs(l) - g, Math.abs(h) <= p ? (l >= 0 ? n = y(o + Math.atan2(t.x, -t.y), this.over) : n = y(o - Math.atan2(-t.x, t.y), this.over), t.x = n, t.y = r, t) : (n = y(o + Math.atan2(t.x * i, s * this.cos_p14 * e - t.y * this.sin_p14 * i), this.over), t.x = n, t.y = r, t));
}
var Nr = ["ortho"];
const Ir = {
  init: Pr,
  forward: br,
  inverse: Ar,
  names: Nr
};
var I = {
  FRONT: 1,
  RIGHT: 2,
  BACK: 3,
  LEFT: 4,
  TOP: 5,
  BOTTOM: 6
}, b = {
  AREA_0: 1,
  AREA_1: 2,
  AREA_2: 3,
  AREA_3: 4
};
function Cr() {
  this.x0 = this.x0 || 0, this.y0 = this.y0 || 0, this.lat0 = this.lat0 || 0, this.long0 = this.long0 || 0, this.lat_ts = this.lat_ts || 0, this.title = this.title || "Quadrilateralized Spherical Cube", this.lat0 >= g - P / 2 ? this.face = I.TOP : this.lat0 <= -(g - P / 2) ? this.face = I.BOTTOM : Math.abs(this.long0) <= P ? this.face = I.FRONT : Math.abs(this.long0) <= g + P ? this.face = this.long0 > 0 ? I.RIGHT : I.LEFT : this.face = I.BACK, this.es !== 0 && (this.one_minus_f = 1 - (this.a - this.b) / this.a, this.one_minus_f_squared = this.one_minus_f * this.one_minus_f);
}
function Rr(t) {
  var s = { x: 0, y: 0 }, a, i, e, h, n, r, o = { value: 0 };
  if (t.x -= this.long0, this.es !== 0 ? a = Math.atan(this.one_minus_f_squared * Math.tan(t.y)) : a = t.y, i = t.x, this.face === I.TOP)
    h = g - a, i >= P && i <= g + P ? (o.value = b.AREA_0, e = i - g) : i > g + P || i <= -(g + P) ? (o.value = b.AREA_1, e = i > 0 ? i - C : i + C) : i > -(g + P) && i <= -P ? (o.value = b.AREA_2, e = i + g) : (o.value = b.AREA_3, e = i);
  else if (this.face === I.BOTTOM)
    h = g + a, i >= P && i <= g + P ? (o.value = b.AREA_0, e = -i + g) : i < P && i >= -P ? (o.value = b.AREA_1, e = -i) : i < -P && i >= -(g + P) ? (o.value = b.AREA_2, e = -i - g) : (o.value = b.AREA_3, e = i > 0 ? -i + C : -i - C);
  else {
    var l, _, c, M, f, d, u;
    this.face === I.RIGHT ? i = ut(i, +g) : this.face === I.BACK ? i = ut(i, +C) : this.face === I.LEFT && (i = ut(i, -g)), M = Math.sin(a), f = Math.cos(a), d = Math.sin(i), u = Math.cos(i), l = f * u, _ = f * d, c = M, this.face === I.FRONT ? (h = Math.acos(l), e = jt(h, c, _, o)) : this.face === I.RIGHT ? (h = Math.acos(_), e = jt(h, c, -l, o)) : this.face === I.BACK ? (h = Math.acos(-l), e = jt(h, c, -_, o)) : this.face === I.LEFT ? (h = Math.acos(-_), e = jt(h, c, l, o)) : (h = e = 0, o.value = b.AREA_0);
  }
  return r = Math.atan(12 / C * (e + Math.acos(Math.sin(e) * Math.cos(P)) - g)), n = Math.sqrt((1 - Math.cos(h)) / (Math.cos(r) * Math.cos(r)) / (1 - Math.cos(Math.atan(1 / Math.cos(e))))), o.value === b.AREA_1 ? r += g : o.value === b.AREA_2 ? r += C : o.value === b.AREA_3 && (r += 1.5 * C), s.x = n * Math.cos(r), s.y = n * Math.sin(r), s.x = s.x * this.a + this.x0, s.y = s.y * this.a + this.y0, t.x = s.x, t.y = s.y, t;
}
function Or(t) {
  var s = { lam: 0, phi: 0 }, a, i, e, h, n, r, o, l, _, c = { value: 0 };
  if (t.x = (t.x - this.x0) / this.a, t.y = (t.y - this.y0) / this.a, i = Math.atan(Math.sqrt(t.x * t.x + t.y * t.y)), a = Math.atan2(t.y, t.x), t.x >= 0 && t.x >= Math.abs(t.y) ? c.value = b.AREA_0 : t.y >= 0 && t.y >= Math.abs(t.x) ? (c.value = b.AREA_1, a -= g) : t.x < 0 && -t.x >= Math.abs(t.y) ? (c.value = b.AREA_2, a = a < 0 ? a + C : a - C) : (c.value = b.AREA_3, a += g), _ = C / 12 * Math.tan(a), n = Math.sin(_) / (Math.cos(_) - 1 / Math.sqrt(2)), r = Math.atan(n), e = Math.cos(a), h = Math.tan(i), o = 1 - e * e * h * h * (1 - Math.cos(Math.atan(1 / Math.cos(r)))), o < -1 ? o = -1 : o > 1 && (o = 1), this.face === I.TOP)
    l = Math.acos(o), s.phi = g - l, c.value === b.AREA_0 ? s.lam = r + g : c.value === b.AREA_1 ? s.lam = r < 0 ? r + C : r - C : c.value === b.AREA_2 ? s.lam = r - g : s.lam = r;
  else if (this.face === I.BOTTOM)
    l = Math.acos(o), s.phi = l - g, c.value === b.AREA_0 ? s.lam = -r + g : c.value === b.AREA_1 ? s.lam = -r : c.value === b.AREA_2 ? s.lam = -r - g : s.lam = r < 0 ? -r - C : -r + C;
  else {
    var M, f, d;
    M = o, _ = M * M, _ >= 1 ? d = 0 : d = Math.sqrt(1 - _) * Math.sin(r), _ += d * d, _ >= 1 ? f = 0 : f = Math.sqrt(1 - _), c.value === b.AREA_1 ? (_ = f, f = -d, d = _) : c.value === b.AREA_2 ? (f = -f, d = -d) : c.value === b.AREA_3 && (_ = f, f = d, d = -_), this.face === I.RIGHT ? (_ = M, M = -f, f = _) : this.face === I.BACK ? (M = -M, f = -f) : this.face === I.LEFT && (_ = M, M = f, f = -_), s.phi = Math.acos(-d) - g, s.lam = Math.atan2(f, M), this.face === I.RIGHT ? s.lam = ut(s.lam, -g) : this.face === I.BACK ? s.lam = ut(s.lam, -C) : this.face === I.LEFT && (s.lam = ut(s.lam, +g));
  }
  if (this.es !== 0) {
    var u, m, w;
    u = s.phi < 0 ? 1 : 0, m = Math.tan(s.phi), w = this.b / Math.sqrt(m * m + this.one_minus_f_squared), s.phi = Math.atan(Math.sqrt(this.a * this.a - w * w) / (this.one_minus_f * w)), u && (s.phi = -s.phi);
  }
  return s.lam += this.long0, t.x = s.lam, t.y = s.phi, t;
}
function jt(t, s, a, i) {
  var e;
  return t < p ? (i.value = b.AREA_0, e = 0) : (e = Math.atan2(s, a), Math.abs(e) <= P ? i.value = b.AREA_0 : e > P && e <= g + P ? (i.value = b.AREA_1, e -= g) : e > g + P || e <= -(g + P) ? (i.value = b.AREA_2, e = e >= 0 ? e - C : e + C) : (i.value = b.AREA_3, e += g)), e;
}
function ut(t, s) {
  var a = t + s;
  return a < -C ? a += Gt : a > +C && (a -= Gt), a;
}
var kr = ["Quadrilateralized Spherical Cube", "Quadrilateralized_Spherical_Cube", "qsc"];
const Tr = {
  init: Cr,
  forward: Rr,
  inverse: Or,
  names: kr
};
var ns = [
  [1, 22199e-21, -715515e-10, 31103e-10],
  [0.9986, -482243e-9, -24897e-9, -13309e-10],
  [0.9954, -83103e-8, -448605e-10, -986701e-12],
  [0.99, -135364e-8, -59661e-9, 36777e-10],
  [0.9822, -167442e-8, -449547e-11, -572411e-11],
  [0.973, -214868e-8, -903571e-10, 18736e-12],
  [0.96, -305085e-8, -900761e-10, 164917e-11],
  [0.9427, -382792e-8, -653386e-10, -26154e-10],
  [0.9216, -467746e-8, -10457e-8, 481243e-11],
  [0.8962, -536223e-8, -323831e-10, -543432e-11],
  [0.8679, -609363e-8, -113898e-9, 332484e-11],
  [0.835, -698325e-8, -640253e-10, 934959e-12],
  [0.7986, -755338e-8, -500009e-10, 935324e-12],
  [0.7597, -798324e-8, -35971e-9, -227626e-11],
  [0.7186, -851367e-8, -701149e-10, -86303e-10],
  [0.6732, -986209e-8, -199569e-9, 191974e-10],
  [0.6213, -0.010418, 883923e-10, 624051e-11],
  [0.5722, -906601e-8, 182e-6, 624051e-11],
  [0.5322, -677797e-8, 275608e-9, 624051e-11]
], mt = [
  [-520417e-23, 0.0124, 121431e-23, -845284e-16],
  [0.062, 0.0124, -126793e-14, 422642e-15],
  [0.124, 0.0124, 507171e-14, -160604e-14],
  [0.186, 0.0123999, -190189e-13, 600152e-14],
  [0.248, 0.0124002, 710039e-13, -224e-10],
  [0.31, 0.0123992, -264997e-12, 835986e-13],
  [0.372, 0.0124029, 988983e-12, -311994e-12],
  [0.434, 0.0123893, -369093e-11, -435621e-12],
  [0.4958, 0.0123198, -102252e-10, -345523e-12],
  [0.5571, 0.0121916, -154081e-10, -582288e-12],
  [0.6176, 0.0119938, -241424e-10, -525327e-12],
  [0.6769, 0.011713, -320223e-10, -516405e-12],
  [0.7346, 0.0113541, -397684e-10, -609052e-12],
  [0.7903, 0.0109107, -489042e-10, -104739e-11],
  [0.8435, 0.0103431, -64615e-9, -140374e-14],
  [0.8936, 969686e-8, -64636e-9, -8547e-9],
  [0.9394, 840947e-8, -192841e-9, -42106e-10],
  [0.9761, 616527e-8, -256e-6, -42106e-10],
  [1, 328947e-8, -319159e-9, -42106e-10]
], fa = 0.8487, ga = 1.3523, ma = F / 5, jr = 1 / ma, ot = 18, Wt = function(t, s) {
  return t[0] + s * (t[1] + s * (t[2] + s * t[3]));
}, Lr = function(t, s) {
  return t[1] + s * (2 * t[2] + s * 3 * t[3]);
};
function qr(t, s, a, i) {
  for (var e = s; i; --i) {
    var h = t(e);
    if (e -= h, Math.abs(h) < a)
      break;
  }
  return e;
}
function Fr() {
  this.x0 = this.x0 || 0, this.y0 = this.y0 || 0, this.long0 = this.long0 || 0, this.es = 0, this.title = this.title || "Robinson";
}
function Ur(t) {
  var s = y(t.x - this.long0, this.over), a = Math.abs(t.y), i = Math.floor(a * ma);
  i < 0 ? i = 0 : i >= ot && (i = ot - 1), a = F * (a - jr * i);
  var e = {
    x: Wt(ns[i], a) * s,
    y: Wt(mt[i], a)
  };
  return t.y < 0 && (e.y = -e.y), e.x = e.x * this.a * fa + this.x0, e.y = e.y * this.a * ga + this.y0, t.z !== void 0 && (e.z = t.z), t.m !== void 0 && (e.m = t.m), e;
}
function Dr(t) {
  var s = {
    x: (t.x - this.x0) / (this.a * fa),
    y: Math.abs(t.y - this.y0) / (this.a * ga)
  };
  if (s.y >= 1)
    s.x /= ns[ot][0], s.y = t.y < 0 ? -g : g;
  else {
    var a = Math.floor(s.y * ot);
    for (a < 0 ? a = 0 : a >= ot && (a = ot - 1); ; )
      if (mt[a][0] > s.y)
        --a;
      else if (mt[a + 1][0] <= s.y)
        ++a;
      else
        break;
    var i = mt[a], e = 5 * (s.y - i[0]) / (mt[a + 1][0] - i[0]);
    e = qr(function(h) {
      return (Wt(i, h) - s.y) / Lr(i, h);
    }, e, p, 100), s.x /= Wt(ns[a], e), s.y = (5 * a + e) * N, t.y < 0 && (s.y = -s.y);
  }
  return s.x = y(s.x + this.long0, this.over), t.z !== void 0 && (s.z = t.z), t.m !== void 0 && (s.m = t.m), s;
}
var zr = ["Robinson", "robin"];
const Br = {
  init: Fr,
  forward: Ur,
  inverse: Dr,
  names: zr
};
function Hr() {
  this.name = "geocent";
}
function Wr(t) {
  var s = sa(t, this.es, this.a);
  return s;
}
function Qr(t) {
  var s = aa(t, this.es, this.a, this.b);
  return s;
}
var Vr = ["Geocentric", "geocentric", "geocent", "Geocent"];
const Kr = {
  init: Hr,
  forward: Wr,
  inverse: Qr,
  names: Vr
};
var T = {
  N_POLE: 0,
  S_POLE: 1,
  EQUIT: 2,
  OBLIQ: 3
}, dt = {
  h: { def: 1e5, num: !0 },
  // default is Karman line, no default in PROJ.7
  azi: { def: 0, num: !0, degrees: !0 },
  // default is North
  tilt: { def: 0, num: !0, degrees: !0 },
  // default is Nadir
  long0: { def: 0, num: !0 },
  // default is Greenwich, conversion to rad is automatic
  lat0: { def: 0, num: !0 }
  // default is Equator, conversion to rad is automatic
};
function Xr() {
  if (Object.keys(dt).forEach((function(a) {
    if (typeof this[a] > "u")
      this[a] = dt[a].def;
    else {
      if (dt[a].num && isNaN(this[a]))
        throw new Error("Invalid parameter value, must be numeric " + a + " = " + this[a]);
      dt[a].num && (this[a] = parseFloat(this[a]));
    }
    dt[a].degrees && (this[a] = this[a] * N);
  }).bind(this)), Math.abs(Math.abs(this.lat0) - g) < p ? this.mode = this.lat0 < 0 ? T.S_POLE : T.N_POLE : Math.abs(this.lat0) < p ? this.mode = T.EQUIT : (this.mode = T.OBLIQ, this.sinph0 = Math.sin(this.lat0), this.cosph0 = Math.cos(this.lat0)), this.pn1 = this.h / this.a, this.pn1 <= 0 || this.pn1 > 1e10)
    throw new Error("Invalid height");
  this.p = 1 + this.pn1, this.rp = 1 / this.p, this.h1 = 1 / this.pn1, this.pfact = (this.p + 1) * this.h1, this.es = 0;
  var t = this.tilt, s = this.azi;
  this.cg = Math.cos(s), this.sg = Math.sin(s), this.cw = Math.cos(t), this.sw = Math.sin(t);
}
function Jr(t) {
  t.x -= this.long0;
  var s = Math.sin(t.y), a = Math.cos(t.y), i = Math.cos(t.x), e, h;
  switch (this.mode) {
    case T.OBLIQ:
      h = this.sinph0 * s + this.cosph0 * a * i;
      break;
    case T.EQUIT:
      h = a * i;
      break;
    case T.S_POLE:
      h = -s;
      break;
    case T.N_POLE:
      h = s;
      break;
  }
  switch (h = this.pn1 / (this.p - h), e = h * a * Math.sin(t.x), this.mode) {
    case T.OBLIQ:
      h *= this.cosph0 * s - this.sinph0 * a * i;
      break;
    case T.EQUIT:
      h *= s;
      break;
    case T.N_POLE:
      h *= -(a * i);
      break;
    case T.S_POLE:
      h *= a * i;
      break;
  }
  var n, r;
  return n = h * this.cg + e * this.sg, r = 1 / (n * this.sw * this.h1 + this.cw), e = (e * this.cg - h * this.sg) * this.cw * r, h = n * r, t.x = e * this.a, t.y = h * this.a, t;
}
function Zr(t) {
  t.x /= this.a, t.y /= this.a;
  var s = { x: t.x, y: t.y }, a, i, e;
  e = 1 / (this.pn1 - t.y * this.sw), a = this.pn1 * t.x * e, i = this.pn1 * t.y * this.cw * e, t.x = a * this.cg + i * this.sg, t.y = i * this.cg - a * this.sg;
  var h = q(t.x, t.y);
  if (Math.abs(h) < p)
    s.x = 0, s.y = t.y;
  else {
    var n, r;
    switch (r = 1 - h * h * this.pfact, r = (this.p - Math.sqrt(r)) / (this.pn1 / h + h / this.pn1), n = Math.sqrt(1 - r * r), this.mode) {
      case T.OBLIQ:
        s.y = Math.asin(n * this.sinph0 + t.y * r * this.cosph0 / h), t.y = (n - this.sinph0 * Math.sin(s.y)) * h, t.x *= r * this.cosph0;
        break;
      case T.EQUIT:
        s.y = Math.asin(t.y * r / h), t.y = n * h, t.x *= r;
        break;
      case T.N_POLE:
        s.y = Math.asin(n), t.y = -t.y;
        break;
      case T.S_POLE:
        s.y = -Math.asin(n);
        break;
    }
    s.x = Math.atan2(t.x, t.y);
  }
  return t.x = s.x + this.long0, t.y = s.y, t;
}
var Yr = ["Tilted_Perspective", "tpers"];
const $r = {
  init: Xr,
  forward: Jr,
  inverse: Zr,
  names: Yr
};
function tn() {
  if (this.flip_axis = this.sweep === "x" ? 1 : 0, this.h = Number(this.h), this.radius_g_1 = this.h / this.a, this.radius_g_1 <= 0 || this.radius_g_1 > 1e10)
    throw new Error();
  if (this.radius_g = 1 + this.radius_g_1, this.C = this.radius_g * this.radius_g - 1, this.es !== 0) {
    var t = 1 - this.es, s = 1 / t;
    this.radius_p = Math.sqrt(t), this.radius_p2 = t, this.radius_p_inv2 = s, this.shape = "ellipse";
  } else
    this.radius_p = 1, this.radius_p2 = 1, this.radius_p_inv2 = 1, this.shape = "sphere";
  this.title || (this.title = "Geostationary Satellite View");
}
function sn(t) {
  var s = t.x, a = t.y, i, e, h, n;
  if (s = s - this.long0, this.shape === "ellipse") {
    a = Math.atan(this.radius_p2 * Math.tan(a));
    var r = this.radius_p / q(this.radius_p * Math.cos(a), Math.sin(a));
    if (e = r * Math.cos(s) * Math.cos(a), h = r * Math.sin(s) * Math.cos(a), n = r * Math.sin(a), (this.radius_g - e) * e - h * h - n * n * this.radius_p_inv2 < 0)
      return t.x = Number.NaN, t.y = Number.NaN, t;
    i = this.radius_g - e, this.flip_axis ? (t.x = this.radius_g_1 * Math.atan(h / q(n, i)), t.y = this.radius_g_1 * Math.atan(n / i)) : (t.x = this.radius_g_1 * Math.atan(h / i), t.y = this.radius_g_1 * Math.atan(n / q(h, i)));
  } else this.shape === "sphere" && (i = Math.cos(a), e = Math.cos(s) * i, h = Math.sin(s) * i, n = Math.sin(a), i = this.radius_g - e, this.flip_axis ? (t.x = this.radius_g_1 * Math.atan(h / q(n, i)), t.y = this.radius_g_1 * Math.atan(n / i)) : (t.x = this.radius_g_1 * Math.atan(h / i), t.y = this.radius_g_1 * Math.atan(n / q(h, i))));
  return t.x = t.x * this.a, t.y = t.y * this.a, t;
}
function an(t) {
  var s = -1, a = 0, i = 0, e, h, n, r;
  if (t.x = t.x / this.a, t.y = t.y / this.a, this.shape === "ellipse") {
    this.flip_axis ? (i = Math.tan(t.y / this.radius_g_1), a = Math.tan(t.x / this.radius_g_1) * q(1, i)) : (a = Math.tan(t.x / this.radius_g_1), i = Math.tan(t.y / this.radius_g_1) * q(1, a));
    var o = i / this.radius_p;
    if (e = a * a + o * o + s * s, h = 2 * this.radius_g * s, n = h * h - 4 * e * this.C, n < 0)
      return t.x = Number.NaN, t.y = Number.NaN, t;
    r = (-h - Math.sqrt(n)) / (2 * e), s = this.radius_g + r * s, a *= r, i *= r, t.x = Math.atan2(a, s), t.y = Math.atan(i * Math.cos(t.x) / s), t.y = Math.atan(this.radius_p_inv2 * Math.tan(t.y));
  } else if (this.shape === "sphere") {
    if (this.flip_axis ? (i = Math.tan(t.y / this.radius_g_1), a = Math.tan(t.x / this.radius_g_1) * Math.sqrt(1 + i * i)) : (a = Math.tan(t.x / this.radius_g_1), i = Math.tan(t.y / this.radius_g_1) * Math.sqrt(1 + a * a)), e = a * a + i * i + s * s, h = 2 * this.radius_g * s, n = h * h - 4 * e * this.C, n < 0)
      return t.x = Number.NaN, t.y = Number.NaN, t;
    r = (-h - Math.sqrt(n)) / (2 * e), s = this.radius_g + r * s, a *= r, i *= r, t.x = Math.atan2(a, s), t.y = Math.atan(i * Math.cos(t.x) / s);
  }
  return t.x = t.x + this.long0, t;
}
var en = ["Geostationary Satellite View", "Geostationary_Satellite", "geos"];
const hn = {
  init: tn,
  forward: sn,
  inverse: an,
  names: en
};
var Et = 1.340264, vt = -0.081106, St = 893e-6, xt = 3796e-6, Qt = Math.sqrt(3) / 2;
function rn() {
  this.long0 = this.long0 !== void 0 ? this.long0 : 0, this.x0 = this.x0 !== void 0 ? this.x0 : 0, this.y0 = this.y0 !== void 0 ? this.y0 : 0, this.es !== 0 && (this.apa = ua(this.es), this.qp = W(this.e, 1), this.rqda = Math.sqrt(0.5 * this.qp));
}
function nn(t) {
  var s = y(t.x - this.long0, this.over), a = t.y, i = Math.sin(a);
  this.es !== 0 && (i = W(this.e, i) / this.qp);
  var e = Math.asin(Qt * i), h = e * e, n = h * h * h;
  return t.x = s * Math.cos(e) / (Qt * (Et + 3 * vt * h + n * (7 * St + 9 * xt * h))), t.y = e * (Et + vt * h + n * (St + xt * h)), this.es !== 0 && (t.x *= this.rqda, t.y *= this.rqda), t.x = this.a * t.x + this.x0, t.y = this.a * t.y + this.y0, t;
}
function on(t) {
  t.x = (t.x - this.x0) / this.a, t.y = (t.y - this.y0) / this.a, this.es !== 0 && (t.x /= this.rqda, t.y /= this.rqda);
  var s = 1e-9, a = 12, i = t.y, e, h, n, r, o, l;
  for (l = 0; l < a && (e = i * i, h = e * e * e, n = i * (Et + vt * e + h * (St + xt * e)) - t.y, r = Et + 3 * vt * e + h * (7 * St + 9 * xt * e), i -= o = n / r, !(Math.abs(o) < s)); ++l)
    ;
  return e = i * i, h = e * e * e, t.x = Qt * t.x * (Et + 3 * vt * e + h * (7 * St + 9 * xt * e)) / Math.cos(i), t.y = Math.asin(Math.sin(i) / Qt), this.es !== 0 && (t.y = _a(t.y, this.apa)), t.x = y(t.x + this.long0, this.over), t;
}
var ln = ["eqearth", "Equal Earth", "Equal_Earth"];
const cn = {
  init: rn,
  forward: nn,
  inverse: on,
  names: ln
};
var At = 1e-10;
function un() {
  var t;
  if (this.phi1 = this.lat1, Math.abs(this.phi1) < At)
    throw new Error();
  this.es ? (this.en = _s(this.es), this.m1 = Mt(
    this.phi1,
    this.am1 = Math.sin(this.phi1),
    t = Math.cos(this.phi1),
    this.en
  ), this.am1 = t / (Math.sqrt(1 - this.es * this.am1 * this.am1) * this.am1), this.inverse = Mn, this.forward = _n) : (Math.abs(this.phi1) + At >= g ? this.cphi1 = 0 : this.cphi1 = 1 / Math.tan(this.phi1), this.inverse = fn, this.forward = dn);
}
function _n(t) {
  var s = y(t.x - (this.long0 || 0), this.over), a = t.y, i, e, h;
  return i = this.am1 + this.m1 - Mt(a, e = Math.sin(a), h = Math.cos(a), this.en), e = h * s / (i * Math.sqrt(1 - this.es * e * e)), t.x = i * Math.sin(e), t.y = this.am1 - i * Math.cos(e), t.x = this.a * t.x + (this.x0 || 0), t.y = this.a * t.y + (this.y0 || 0), t;
}
function Mn(t) {
  t.x = (t.x - (this.x0 || 0)) / this.a, t.y = (t.y - (this.y0 || 0)) / this.a;
  var s, a, i, e;
  if (a = q(t.x, t.y = this.am1 - t.y), e = Ms(this.am1 + this.m1 - a, this.es, this.en), (s = Math.abs(e)) < g)
    s = Math.sin(e), i = a * Math.atan2(t.x, t.y) * Math.sqrt(1 - this.es * s * s) / Math.cos(e);
  else if (Math.abs(s - g) <= At)
    i = 0;
  else
    throw new Error();
  return t.x = y(i + (this.long0 || 0), this.over), t.y = Y(e), t;
}
function dn(t) {
  var s = y(t.x - (this.long0 || 0), this.over), a = t.y, i, e;
  return e = this.cphi1 + this.phi1 - a, Math.abs(e) > At ? (t.x = e * Math.sin(i = s * Math.cos(a) / e), t.y = this.cphi1 - e * Math.cos(i)) : t.x = t.y = 0, t.x = this.a * t.x + (this.x0 || 0), t.y = this.a * t.y + (this.y0 || 0), t;
}
function fn(t) {
  t.x = (t.x - (this.x0 || 0)) / this.a, t.y = (t.y - (this.y0 || 0)) / this.a;
  var s, a, i = q(t.x, t.y = this.cphi1 - t.y);
  if (a = this.cphi1 + this.phi1 - i, Math.abs(a) > g)
    throw new Error();
  return Math.abs(Math.abs(a) - g) <= At ? s = 0 : s = i * Math.atan2(t.x, t.y) / Math.cos(a), t.x = y(s + (this.long0 || 0), this.over), t.y = Y(a), t;
}
var gn = ["bonne", "Bonne (Werner lat_1=90)"];
const mn = {
  init: un,
  names: gn
}, Us = {
  OBLIQUE: {
    forward: vn,
    inverse: xn
  },
  TRANSVERSE: {
    forward: Sn,
    inverse: Gn
  }
}, Vt = {
  ROTATE: {
    o_alpha: "oAlpha",
    o_lon_c: "oLongC",
    o_lat_c: "oLatC"
  },
  NEW_POLE: {
    o_lat_p: "oLatP",
    o_lon_p: "oLongP"
  },
  NEW_EQUATOR: {
    o_lon_1: "oLong1",
    o_lat_1: "oLat1",
    o_lon_2: "oLong2",
    o_lat_2: "oLat2"
  }
};
function pn() {
  if (this.x0 = this.x0 || 0, this.y0 = this.y0 || 0, this.long0 = this.long0 || 0, this.title = this.title || "General Oblique Transformation", this.isIdentity = Zs.includes(this.o_proj), !this.o_proj)
    throw new Error("Missing parameter: o_proj");
  if (this.o_proj === "ob_tran")
    throw new Error("Invalid value for o_proj: " + this.o_proj);
  const t = this.projStr.replace("+proj=ob_tran", "").replace("+o_proj=", "+proj=").trim(), s = B(t);
  if (!s)
    throw new Error("Invalid parameter: o_proj. Unknown projection " + this.o_proj);
  s.long0 = 0, this.obliqueProjection = s;
  let a;
  const i = Object.keys(Vt), e = (r) => {
    if (typeof this[r] > "u")
      return;
    const o = parseFloat(this[r]) * N;
    if (isNaN(o))
      throw new Error("Invalid value for " + r + ": " + this[r]);
    return o;
  };
  for (let r = 0; r < i.length; r++) {
    const o = i[r], l = Vt[o], _ = Object.entries(l);
    if (_.some(
      ([c]) => typeof this[c] < "u"
    )) {
      a = l;
      for (let c = 0; c < _.length; c++) {
        const [M, f] = _[c], d = e(M);
        if (typeof d > "u")
          throw new Error("Missing parameter: " + M + ".");
        this[f] = d;
      }
      break;
    }
  }
  if (!a)
    throw new Error("No valid parameters provided for ob_tran projection.");
  const { lamp: h, phip: n } = En(this, a);
  this.lamp = h, Math.abs(n) > p ? (this.cphip = Math.cos(n), this.sphip = Math.sin(n), this.projectionType = Us.OBLIQUE) : this.projectionType = Us.TRANSVERSE;
}
function yn(t) {
  return this.projectionType.forward(this, t);
}
function wn(t) {
  return this.projectionType.inverse(this, t);
}
function En(t, s) {
  let a, i;
  if (s === Vt.ROTATE) {
    let e = t.oLongC, h = t.oLatC, n = t.oAlpha;
    if (Math.abs(Math.abs(h) - g) <= p)
      throw new Error("Invalid value for o_lat_c: " + t.o_lat_c + " should be < 90°");
    i = e + Math.atan2(-1 * Math.cos(n), -1 * Math.sin(n) * Math.sin(h)), a = Math.asin(Math.cos(h) * Math.sin(n));
  } else if (s === Vt.NEW_POLE)
    i = t.oLongP, a = t.oLatP;
  else {
    let e = t.oLong1, h = t.oLat1, n = t.oLong2, r = t.oLat2, o = Math.abs(h);
    if (Math.abs(h) > g - p)
      throw new Error("Invalid value for o_lat_1: " + t.o_lat_1 + " should be < 90°");
    if (Math.abs(r) > g - p)
      throw new Error("Invalid value for o_lat_2: " + t.o_lat_2 + " should be < 90°");
    if (Math.abs(h - r) < p)
      throw new Error("Invalid value for o_lat_1 and o_lat_2: o_lat_1 should be different from o_lat_2");
    if (o < p)
      throw new Error("Invalid value for o_lat_1: o_lat_1 should be different from zero");
    i = Math.atan2(
      Math.cos(h) * Math.sin(r) * Math.cos(e) - Math.sin(h) * Math.cos(r) * Math.cos(n),
      Math.sin(h) * Math.cos(r) * Math.sin(n) - Math.cos(h) * Math.sin(r) * Math.sin(e)
    ), a = Math.atan(-1 * Math.cos(i - e) / Math.tan(h));
  }
  return { lamp: i, phip: a };
}
function vn(t, s) {
  let { x: a, y: i } = s;
  a = y(a - t.long0, t.over);
  const e = Math.cos(a), h = Math.sin(i), n = Math.cos(i);
  s.x = y(
    Math.atan2(
      n * Math.sin(a),
      t.sphip * n * e + t.cphip * h
    ) + t.lamp
  ), s.y = Math.asin(
    t.sphip * h - t.cphip * n * e
  );
  const r = t.obliqueProjection.forward(s);
  return t.isIdentity && (r.x *= F, r.y *= F), r;
}
function Sn(t, s) {
  let { x: a, y: i } = s;
  a = y(a - t.long0, t.over);
  const e = Math.cos(i), h = Math.cos(a);
  s.x = y(
    Math.atan2(
      e * Math.sin(a),
      Math.sin(i)
    ) + t.lamp
  ), s.y = Math.asin(-1 * e * h);
  const n = t.obliqueProjection.forward(s);
  return t.isIdentity && (n.x *= F, n.y *= F), n;
}
function xn(t, s) {
  t.isIdentity && (s.x *= N, s.y *= N);
  const a = t.obliqueProjection.inverse(s);
  let { x: i, y: e } = a;
  if (i < Number.MAX_VALUE) {
    i -= t.lamp;
    const h = Math.cos(i), n = Math.sin(e), r = Math.cos(e);
    s.x = Math.atan2(
      r * Math.sin(i),
      t.sphip * r * h - t.cphip * n
    ), s.y = Math.asin(
      t.sphip * n + t.cphip * r * h
    );
  }
  return s.x = y(s.x + t.long0), s;
}
function Gn(t, s) {
  t.isIdentity && (s.x *= N, s.y *= N);
  const a = t.obliqueProjection.inverse(s);
  let { x: i, y: e } = a;
  if (i < Number.MAX_VALUE) {
    const h = Math.cos(e);
    i -= t.lamp, s.x = Math.atan2(
      h * Math.sin(i),
      -1 * Math.sin(e)
    ), s.y = Math.asin(
      h * Math.cos(i)
    );
  }
  return s.x = y(s.x + t.long0), s;
}
var Pn = ["General Oblique Transformation", "General_Oblique_Transformation", "ob_tran"];
const bn = {
  init: pn,
  forward: yn,
  inverse: wn,
  names: Pn
};
function An(t) {
  t.Proj.projections.add(qt), t.Proj.projections.add(Ft), t.Proj.projections.add(Me), t.Proj.projections.add(ve), t.Proj.projections.add(be), t.Proj.projections.add(Re), t.Proj.projections.add(qe), t.Proj.projections.add(Be), t.Proj.projections.add(Ke), t.Proj.projections.add($e), t.Proj.projections.add(ch), t.Proj.projections.add(gh), t.Proj.projections.add(Eh), t.Proj.projections.add(bh), t.Proj.projections.add(Rh), t.Proj.projections.add(Lh), t.Proj.projections.add(Bh), t.Proj.projections.add(Kh), t.Proj.projections.add(Yh), t.Proj.projections.add(ir), t.Proj.projections.add(or), t.Proj.projections.add(Mr), t.Proj.projections.add(pr), t.Proj.projections.add(Gr), t.Proj.projections.add(Ir), t.Proj.projections.add(Tr), t.Proj.projections.add(Br), t.Proj.projections.add(Kr), t.Proj.projections.add($r), t.Proj.projections.add(hn), t.Proj.projections.add(cn), t.Proj.projections.add(mn), t.Proj.projections.add(bn);
}
const Nn = Object.assign(Ii, {
  defaultDatum: "WGS84",
  Proj: B,
  WGS84: new B("WGS84"),
  Point: _t,
  toPoint: cs,
  defs: O,
  nadgrid: li,
  transform: Ni,
  mgrs: Ci,
  version: "__VERSION__"
});
An(Nn);
export {
  Nn as default
};
