// Formata e valida CNPJ no front-end
// - formataCNPJ: aplica máscara 00.000.000/0000-00
// - limpaCNPJ: remove não-dígitos
// - validaCNPJ: algoritmo oficial de dígitos verificadores
export function limpaCNPJ(v = "") {
  return String(v).replace(/\D/g, "");
}

export function formataCNPJ(v = "") {
  const d = limpaCNPJ(v).slice(0, 14);
  const p1 = d.slice(0, 2);
  const p2 = d.slice(2, 5);
  const p3 = d.slice(5, 8);
  const p4 = d.slice(8, 12);
  const p5 = d.slice(12, 14);
  let out = "";
  if (p1) out += p1;
  if (p2) out += "." + p2;
  if (p3) out += "." + p3;
  if (p4) out += "/" + p4;
  if (p5) out += "-" + p5;
  return out;
}

export function validaCNPJ(v = "") {
  const c = limpaCNPJ(v);
  if (c.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(c)) return false; // repetidos
  const calcDV = (base) => {
    let soma = 0;
    let pos = base.length - 7;
    for (let i = base.length; i >= 1; i--) {
      soma += parseInt(base[base.length - i], 10) * pos--;
      if (pos < 2) pos = 9;
    }
    const r = soma % 11;
    return r < 2 ? 0 : 11 - r;
  };
  const dv1 = calcDV(c.substring(0, 12));
  const dv2 = calcDV(c.substring(0, 12) + dv1);
  return String(dv1) === c[12] && String(dv2) === c[13];
}
