// Solo se comprueba la salida de los casos de prueba. Nunca ejecutar código de alumnos aquí.
const lines = s=>s.split("\n").map(v=>v.trim()).filter(Boolean);
const has = (...parts)=>s=>parts.every(p=>s.includes(p));
const count = n=>s=>lines(s).length===n;
const tests = {
  m0_l1:[s=>/hola/i.test(s)],m0_l2:[count(3)],m0_l3:[has("errores")],
  m1_l1:[s=>s.trim().split(/\s+/).length>=3],m1_l2:[has("int","float","str","bool")],
  m1_l3:[has("Ana, en 5 años tendrás 34.")],m1_e1:[count(6),has("Nombre","Edad","Ciudad","Oficio")],
  m2_l1:[s=>lines(s).includes("22"),count(7)],m2_l2:[has("conducir")],
  m2_l3:[has("Tienes 26 años."),has("Tienes 36 años.")],m2_e1:[has("37.78"),has("32.00")],
  m3_l1:[has("Sobresaliente"),has("Aprobado"),has("Suspendido")],
  m3_l2:[s=>lines(s).join(",")==="3,6,9,12,15,18"],
  m3_l3:[s=>lines(s).join(",")==="1,2,3,4,5,6,7,8,9,10"],
  m3_e1:[has("22.86","Normal"),has("31.14","Obesidad")],
  m4_l1:[has("Hola, Python"),has("HOLA, PYTHON")],m4_l2:[has("4"),has("Aprendiendo_Python_desde")],
  m4_e1:[has("Inv"),s=>/fuerte/i.test(s)],
  m5_l1:[s=>/sum: 31/i.test(s),has("9"),has("1")],m5_l2:[has("1. a","3. c")],m5_l3:[has("Ana (30) - Madrid")],
  m5_e1:[s=>lines(s).filter(l=>/^[1-9]/.test(l)).length>=3,count(5)],
  m6_l1:[s=>lines(s).filter(l=>l.includes(":")).length>=4],m6_l2:[has("{1, 2, 3, 4, 5, 6}")],
  m6_e1:[has("111","a@x.com"),s=>/no encon/i.test(s)],
  m7_l1:[s=>s.toLowerCase().split("hola").length>=3],
  m7_l2:[s=>lines(s).includes("6.0"),s=>lines(s).includes("25.0")],
  m7_l3:[has("42"),has("Cancelado")],m7_e1:[has("1500"),has("800"),has("Bloqueado")],
  m8_l1:[s=>lines(s).length>=2],m8_l2:[has("3.14","12")],m8_l3:[has("Rex dice Guau!")],
  m8_e1:[has("lotr","hobbit","dune"),has("Total","4")]
};
export function passes(id,outputs) {
  const rules = tests[id];
  return Array.isArray(outputs) && outputs.length===rules.length &&
    rules.every((test,i)=>typeof outputs[i]==="string" && outputs[i].length<=8192 && test(outputs[i]));
}
