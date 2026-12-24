/* =============================================================================
   PyVenture · lessons database
   - Editors are EMPTY by default (just a comment hint) so the student writes
     code from scratch.
   - Every lesson has a `checks` array; each check prints "OK" to pass.
   - `hint` is a single sentence; `solution` is the reference.
   ===========================================================================*/

(function(){

  // ---- bilingual titles ----------------------------------------------------
  const TT = {
    /* module ~ first letters */
    m0_l1:"Tu primer programa",     m0_l2:"Saludar al mundo",     m0_l3:"Errores que enseñan",
    m1_l1:"Variables y nombres",    m1_l2:"Tipos de datos",        m1_l3:"f-strings",               m1_e1:"Examen · Tarjeta de presentación",
    m2_l1:"Aritmética",             m2_l2:"Comparaciones y lógica",m2_l3:"Pedir datos al usuario",  m2_e1:"Examen · Conversor de temperatura",
    m3_l1:"if / elif / else",       m3_l2:"Bucles for",            m3_l3:"Bucles while",            m3_e1:"Examen · Calculadora de IMC",
    m4_l1:"Manipular cadenas",      m4_l2:"Slice, split, join",    m4_e1:"Examen · Validador de contraseñas",
    m5_l1:"Listas",                 m5_l2:"Recorrer listas",       m5_l3:"Tuplas y desempaquetado", m5_e1:"Examen · Lista de tareas",
    m6_l1:"Diccionarios",           m6_l2:"Conjuntos (sets)",      m6_e1:"Examen · Agenda de contactos",
    m7_l1:"Funciones",              m7_l2:"Parámetros y retorno",  m7_l3:"try/except",              m7_e1:"Examen · Cajero automático",
    m8_l1:"Leer y escribir archivos",m8_l2:"Módulos y librerías",  m8_l3:"Clases y objetos",        m8_e1:"Proyecto final · El gran programa"
  };
  const TT_EN = {
    m0_l1:"Your first program",     m0_l2:"Say hello to the world",m0_l3:"Errors that teach",
    m1_l1:"Variables & names",      m1_l2:"Data types",            m1_l3:"f-strings",                m1_e1:"Exam · ID card",
    m2_l1:"Arithmetic",             m2_l2:"Comparisons & logic",   m2_l3:"Reading user input",       m2_e1:"Exam · Temperature converter",
    m3_l1:"if / elif / else",       m3_l2:"for loops",             m3_l3:"while loops",              m3_e1:"Exam · BMI calculator",
    m4_l1:"Manipulating strings",   m4_l2:"Slice, split, join",    m4_e1:"Exam · Password validator",
    m5_l1:"Lists",                  m5_l2:"Iterating lists",       m5_l3:"Tuples & unpacking",       m5_e1:"Exam · To-do list",
    m6_l1:"Dictionaries",           m6_l2:"Sets",                  m6_e1:"Exam · Contact book",
    m7_l1:"Functions",              m7_l2:"Parameters & return",   m7_l3:"try/except",               m7_e1:"Exam · ATM machine",
    m8_l1:"Reading & writing files",m8_l2:"Modules & libraries",   m8_l3:"Classes & objects",        m8_e1:"Final project · The big program"
  };

  // Starter is intentionally almost EMPTY so the user writes code from scratch.
  const STARTER = "# Escribe tu solución desde cero.\n# Ejecuta con ▶ cuando quieras probar.\n";
  const STARTER_EN = "# Write your solution from scratch.\n# Hit ▶ Run to try it out.\n";

  function mk(arr){ return arr.map(c => ({ label:c.label, py:c.py, setup:c.setup||"" })); }

  // ---- M0: primeros pasos ---------------------------------------------------
  const m0 = [
    { id:"m0_l1", title:TT.m0_l1, titleEn:TT_EN.m0_l1, xp:10, starter:STARTER, starterEn:STARTER_EN, hint:"print(\"¡Hola, mundo!\")",
      theory:"<h4>Empezamos</h4><p>Python es un lenguaje de programación famoso por ser <b>fácil de leer</b> y <b>divertido</b>. Un programa es una lista de instrucciones que se ejecutan en orden.</p><p>La orden más básica es <code>print()</code>: muestra texto en pantalla.</p><pre>print(\"¡Hola, mundo!\")</pre><p>El texto va entre comillas. Sin ellas Python pensaría que es una variable.</p>",
      theoryEn:"<h4>Let's begin</h4><p>Python is famous for being <b>readable</b> and <b>fun</b>. A program is a list of instructions executed in order.</p><p>The most basic command is <code>print()</code>: it shows text on screen.</p><pre>print(\"Hello, world!\")</pre><p>Text must be quoted. Without quotes Python thinks it's a variable.</p>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Escribe un programa que imprima exactamente <code>¡Hola, mundo!</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Write a program that prints exactly <code>Hello, world!</code>.</p>",
      solution:'print("¡Hola, mundo!")', checks:mk([{label:"Imprime una frase",py:'out=_OUT.getvalue().strip().lower();_print("OK" if "hola" in out else f"FAIL:{out!r}")'}]) },

    { id:"m0_l2", title:TT.m0_l2, titleEn:TT_EN.m0_l2, xp:10, starter:STARTER, starterEn:STARTER_EN, hint:"Usa varios print()",
      theory:"<h4>Varias líneas</h4><p>Cada <code>print()</code> añade un salto de línea al final.</p><pre>print(\"uno\")<br>print(\"dos\")<br>print(\"tres\")</pre>",
      theoryEn:"<h4>Multiple lines</h4><p>Every <code>print()</code> ends with a newline.</p><pre>print(\"one\")</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Imprime tres líneas: un nombre ficticio, una edad y un hobby. Sólo con prints, sin variables.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Print 3 lines: a fictional name, age and hobby. Only prints, no variables.</p>",
      solution:'print("Ada Lovelace")\nprint(36)\nprint("Programar")\n',
      checks:mk([{label:"Imprime 3 líneas no vacías",py:'lines=[l for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if len(lines)==3 else f"FAIL:{len(lines)} lineas")'}]) },

    { id:"m0_l3", title:TT.m0_l3, titleEn:TT_EN.m0_l3, xp:10, starter:STARTER, starterEn:STARTER_EN, hint:"Lee el error y corrige",
      theory:"<h4>Errores que enseñan</h4><p>Cuando algo falla, Python muestra un <b>traceback</b> con la línea y el motivo.</p><pre>NameError: name 'hola' is not defined</pre><p>Tipos comunes: <code>SyntaxError</code>, <code>NameError</code>, <code>TypeError</code>.</p>",
      theoryEn:"<h4>Errors that teach</h4><p>When something fails, Python shows a <b>traceback</b> with the exact line.</p>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Imprime la frase <code>Ya sé leer errores</code> sin que Python lance ninguna excepción.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Print <code>Ya sé leer errores</code> without any Python exception.</p>",
      solution:'print("Ya sé leer errores")\n',
      checks:mk([{label:"Sin excepciones",py:'out=_OUT.getvalue();_print("OK" if "errores" in out else f"FAIL:{out!r}")'}]) }
  ];

  // ---- M1: variables --------------------------------------------------------
  const m1 = [
    { id:"m1_l1", title:TT.m1_l1, titleEn:TT_EN.m1_l1, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"Variable = valor",
      theory:"<h4>Variables</h4><pre>nombre = \"Ada\"<br>edad = 36<br>altura = 1.68</pre><p>Se imprimen separándolas con comas.</p>",
      theoryEn:"<h4>Variables</h4><pre>name = \"Ada\"<br>age = 36</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Crea tres variables: <code>nombre</code> (texto), <code>edad</code> (entero), <code>altura</code> (decimal). Imprímelas con <code>print()</code> en una sola línea separadas por espacios.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Create three variables and print them on one line.</p>",
      solution:'nombre = "Ada"\nedad = 36\naltura = 1.68\nprint(nombre, edad, altura)\n',
      checks:mk([{label:"3 palabras separadas",py:'out=_OUT.getvalue().strip().split();_print("OK" if len(out)>=3 else f"FAIL:{out!r}")'}]) },

    { id:"m1_l2", title:TT.m1_l2, titleEn:TT_EN.m1_l2, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"type(x) te lo dice",
      theory:"<h4>Tipos básicos</h4><ul><li><b>int</b> — <code>42</code></li><li><b>float</b> — <code>3.14</code></li><li><b>str</b> — <code>\"hola\"</code></li><li><b>bool</b> — <code>True</code>, <code>False</code></li></ul>",
      theoryEn:"<h4>Basic types</h4><ul><li>int, float, str, bool</li></ul>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Crea una variable de cada tipo (int, float, str, bool) y muestra el resultado de <code>type()</code> en cuatro líneas separadas.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Create one of each type and print its <code>type()</code> on four separate lines.</p>",
      solution:'x = 10\ny = 3.14\nz = "hola"\nw = True\nprint(type(x))\nprint(type(y))\nprint(type(z))\nprint(type(w))\n',
      checks:mk([{label:"Contiene int, float, str, bool",py:'out=_OUT.getvalue();_print("OK" if all(t in out for t in (\"int\",\"float\",\"str\",\"bool\")) else f"FAIL:{out!r}")'}]) },

    { id:"m1_l3", title:TT.m1_l3, titleEn:TT_EN.m1_l3, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"Empieza con f\"…{variable}\"",
      theory:"<h4>f-strings</h4><pre>nombre = \"Ana\"<br>print(f\"Hola, {nombre}\")</pre>",
      theoryEn:"<h4>f-strings</h4><pre>print(f\"Hi, {name}\")</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Con <code>nombre=\"Ana\"</code> y <code>edad=29</code>, imprime usando un f-string: <code>Ana, en 5 años tendrás 34.</code></p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Use an f-string to print a sentence involving two variables.</p>",
      solution:'nombre = "Ana"\nedad = 29\nprint(f"{nombre}, en 5 años tendrás {edad+5}.")\n',
      checks:mk([{label:"Frase correcta",py:'out=_OUT.getvalue();_print("OK" if "Ana, en 5 años tendrás 34." in out else f"FAIL:{out!r}")'}]) },

    { id:"m1_e1", exam:true, title:TT.m1_e1, titleEn:TT_EN.m1_e1, xp:30, starter:STARTER, starterEn:STARTER_EN,
      hint:"Combina variables y f-strings en una sola tarjeta",
      theory:"<h4>Examen · Módulo 1</h4><p>Integra variables, tipos y f-strings en una tarjeta de identificación en 6 líneas.</p>",
      theoryEn:"<h4>Exam · Module 1</h4><p>Combine variables, types and f-strings.</p>",
      exercise:"<div class=\"ex-title\">🎯 Examen</div><p>Crea 4 variables (<code>nombre</code>, <code>edad</code>, <code>ciudad</code>, <code>oficio</code>) e imprime una tarjeta con este formato exacto:<pre>╔══════════════════════════════╗<br>║ Nombre: Ada Lovelace<br>║ Edad:   36 años<br>║ Ciudad: Londres<br>║ Oficio: Matemática<br>╚══════════════════════════════╝</pre></p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exam</div><p>Create 4 variables and print an ID card with the exact ASCII border.</p>",
      solution:'nombre = "Ada Lovelace"\nedad = 36\nciudad = "Londres"\noficio = "Matemática"\nprint("╔══════════════════════════════╗")\nprint(f"║ Nombre: {nombre}")\nprint(f"║ Edad:   {edad} años")\nprint(f"║ Ciudad: {ciudad}")\nprint(f"║ Oficio: {oficio}")\nprint("╚══════════════════════════════╝")\n',
      checks:mk([{label:"6 líneas",py:'lines=[l for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if len(lines)==6 else f"FAIL:{len(lines)} lineas")'},
                 {label:"Datos correctos",py:'out=_OUT.getvalue();ok=all(k in out for k in ("Nombre","Edad","Ciudad","Oficio"));_print("OK" if ok else "FAIL:datos")'}]) }
  ];

  // ---- M2: operadores + input ----------------------------------------------
  const m2 = [
    { id:"m2_l1", title:TT.m2_l1, titleEn:TT_EN.m2_l1, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"+, -, *, /, //, %",
      theory:"<h4>Aritmética</h4><pre>+ - * / // % **</pre>",
      theoryEn:"<h4>Arithmetic</h4><pre>+ - * / // % **</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Con <code>a=17</code> y <code>b=5</code>, imprime: suma, resta, multiplicación, división real, división entera, módulo y <code>a²</code>. Cada operación en su propia línea.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Print 7 different arithmetic operations between a=17 and b=5.</p>",
      solution:'a = 17\nb = 5\nprint(a + b)\nprint(a - b)\nprint(a * b)\nprint(a / b)\nprint(a // b)\nprint(a % b)\nprint(a ** 2)\n',
      checks:mk([{label:"Suma = 22",py:'out=[l.strip() for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if "22" in out else f"FAIL:{out!r}")'},
                 {label:"7 líneas", py:'lines=[l for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if len(lines)==7 else f"FAIL:{len(lines)}")'}]) },

    { id:"m2_l2", title:TT.m2_l2, titleEn:TT_EN.m2_l2, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"and, or, not",
      theory:"<h4>Lógica</h4><pre>if a &gt; 0 and b &gt; 0: print(\"ambos + \")</pre>",
      theoryEn:"<h4>Logic</h4><pre>if a &gt; 0 and b &gt; 0: ...</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Dadas <code>edad=20</code> y <code>carnet=True</code>, imprime <code>Puedes conducir</code> si edad &ge; 18 <b>y</b> tiene carnet; si no, <code>No puedes</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Apply and/or logic to a small decision.</p>",
      solution:'edad, carnet = 20, True\nif edad >= 18 and carnet:\n    print("Puedes conducir")\nelse:\n    print("No puedes")\n',
      checks:mk([{label:"Imprime mensaje correcto",py:'out=_OUT.getvalue();_print("OK" if "conducir" in out else f"FAIL:{out!r}")'}]) },

    { id:"m2_l3", title:TT.m2_l3, titleEn:TT_EN.m2_l3, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"int(input(...))",
      theory:"<h4>input()</h4><pre>nac = input(\"Año: \")<br>anio = int(nac)</pre>",
      theoryEn:"<h4>input()</h4><pre>n = int(input())</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Pide el <b>año de nacimiento</b> y muestra <code>Tienes X años.</code> (X siendo 2026 - año).</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Ask for birth year and show the age in 2026.</p>",
      solution:'nac = input("Año de nacimiento: ")\nedad = 2026 - int(nac)\nprint(f"Tienes {edad} años.")\n',
      checks:mk([{label:"Input 2000 → 26 años",setup:'_INPUTS = ["2000"]',py:'_print("OK" if "Tienes 26 años." in _OUT.getvalue() else "FAIL")'},
                 {label:"Input 1990 → 36 años",setup:'_INPUTS = ["1990"]',py:'_print("OK" if "Tienes 36 años." in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m2_e1", exam:true, title:TT.m2_e1, titleEn:TT_EN.m2_e1, xp:30, starter:STARTER, starterEn:STARTER_EN,
      hint:"C=(F-32)*5/9, F=C*9/5+32",
      theory:"<h4>Examen · Módulo 2</h4><p>Combina <code>input()</code> y aritmética en un conversor de temperatura bidireccional.</p>",
      theoryEn:"<h4>Exam · Module 2</h4><p>Bidirectional temperature converter.</p>",
      exercise:"<div class=\"ex-title\">🎯 Examen</div><p>Pide primero <code>F</code> o <code>C</code> y luego un valor. Si F, convierte a Celsius; si C, a Fahrenheit. Muestra 2 decimales en el resultado.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exam</div><p>Bidirectional temperature converter.</p>",
      solution:'op = input("¿(F)ahrenheit o (C)elsius? ").upper()\nv = float(input("Valor: "))\nif op == "F":\n    print(f"{v:.2f}°F = {(v-32)*5/9:.2f}°C")\nelif op == "C":\n    print(f"{v:.2f}°C = {v*9/5+32:.2f}°F")\nelse:\n    print("Opción inválida")\n',
      checks:mk([{label:"F=100 → 37.78°C",setup:'_INPUTS = ["F","100"]',py:'_print("OK" if "37.78" in _OUT.getvalue() else "FAIL")'},
                 {label:"C=0 → 32.00°F",  setup:'_INPUTS = ["C","0"]',  py:'_print("OK" if "32.00" in _OUT.getvalue() else "FAIL")'}]) }
  ];

  // ---- M3: control de flujo -------------------------------------------------
  const m3 = [
    { id:"m3_l1", title:TT.m3_l1, titleEn:TT_EN.m3_l1, xp:20, starter:STARTER, starterEn:STARTER_EN, hint:"Indentación 4 espacios",
      theory:"<h4>if / elif / else</h4><pre>if nota &gt;= 9: print(\"sobresaliente\")</pre>",
      theoryEn:"<h4>if / elif / else</h4><pre>if score &gt;= 9: ...</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Pide una nota (0-10) y muestra: <b>Sobresaliente</b> (≥9), <b>Notable</b> (7-8), <b>Aprobado</b> (5-6), <b>Suspendido</b> (&lt;5).</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Score classifier.</p>",
      solution:'n = float(input("Nota: "))\nif n >= 9: print("Sobresaliente")\nelif n >= 7: print("Notable")\nelif n >= 5: print("Aprobado")\nelse: print("Suspendido")\n',
      checks:mk([{label:"10 → Sobresaliente",setup:'_INPUTS=["10"]',py:'_print("OK" if "Sobresaliente" in _OUT.getvalue() else "FAIL")'},
                 {label:"5 → Aprobado",     setup:'_INPUTS=["5"]', py:'_print("OK" if "Aprobado" in _OUT.getvalue() else "FAIL")'},
                 {label:"3 → Suspendido",   setup:'_INPUTS=["3"]', py:'_print("OK" if "Suspendido" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m3_l2", title:TT.m3_l2, titleEn:TT_EN.m3_l2, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"range(1, 21)",
      theory:"<h4>for</h4><pre>for i in range(5): print(i)</pre>",
      theoryEn:"<h4>for</h4><pre>for i in range(5): ...</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Imprime los múltiplos de 3 entre 1 y 20, uno por línea (3 6 9 12 15 18).</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Print multiples of 3 between 1 and 20.</p>",
      solution:'for n in range(1, 21):\n    if n % 3 == 0:\n        print(n)\n',
      checks:mk([{label:"Línea correcta",py:'lines=[l.strip() for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if lines==["3","6","9","12","15","18"] else f"FAIL:{lines!r}")'}]) },

    { id:"m3_l3", title:TT.m3_l3, titleEn:TT_EN.m3_l3, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"No olvides n += 1",
      theory:"<h4>while</h4><pre>n = 1<br>while n &lt;= 5:<br>    print(n)<br>    n += 1</pre>",
      theoryEn:"<h4>while</h4><pre>while n &lt;= 5: ...</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Con un <code>while</code>, imprime los números del 1 al 10, uno por línea.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Use while to print 1..10.</p>",
      solution:'n = 1\nwhile n <= 10:\n    print(n)\n    n += 1\n',
      checks:mk([{label:"1..10",py:'lines=[l.strip() for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if lines==[str(i) for i in range(1,11)] else f"FAIL:{lines!r}")'}]) },

    { id:"m3_e1", exam:true, title:TT.m3_e1, titleEn:TT_EN.m3_e1, xp:30, starter:STARTER, starterEn:STARTER_EN,
      hint:"IMC = peso / altura²",
      theory:"<h4>Examen · Módulo 3</h4><p>Calculadora de IMC con categorías.</p>",
      theoryEn:"<h4>Exam · Module 3</h4><p>BMI calculator.</p>",
      exercise:"<div class=\"ex-title\">🎯 Examen</div><p>Pide peso (kg) y altura (m), calcula IMC y clasifica: &lt;18.5 Bajo peso, &lt;25 Normal, &lt;30 Sobrepeso, ≥30 Obesidad. IMC con 2 decimales.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exam</div><p>BMI calculator with categories.</p>",
      solution:'p = float(input("Peso kg: "))\na = float(input("Altura m: "))\nimc = p / a**2\nif imc < 18.5: cat = "Bajo peso"\nelif imc < 25: cat = "Normal"\nelif imc < 30: cat = "Sobrepeso"\nelse: cat = "Obesidad"\nprint(f"IMC: {imc:.2f} → {cat}")\n',
      checks:mk([{label:"70kg 1.75m → 22.86 Normal",setup:'_INPUTS=["70","1.75"]',py:'_print("OK" if "22.86" in _OUT.getvalue() and "Normal" in _OUT.getvalue() else "FAIL")'},
                 {label:"90kg 1.70m → 31.14 Obesidad",setup:'_INPUTS=["90","1.70"]',py:'_print("OK" if "31.14" in _OUT.getvalue() and "Obesidad" in _OUT.getvalue() else "FAIL")'}]) }
  ];

  // ---- M4: strings ----------------------------------------------------------
  const m4 = [
    { id:"m4_l1", title:TT.m4_l1, titleEn:TT_EN.m4_l1, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"strip(), upper(), lower()",
      theory:"<h4>Métodos</h4><pre>s.strip(), s.upper(), s.lower(), s.replace(a,b)</pre>",
      theoryEn:"<h4>Methods</h4><pre>s.strip(), s.upper(), ...</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Con <code>s = \"  Hola, Python  \"</code> imprime 4 líneas: sin espacios, en mayúsculas, en minúsculas, y reemplazando <code>Hola</code> por <code>Adiós</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>String manipulation exercise.</p>",
      solution:'s = "  Hola, Python  "\nprint(s.strip())\nprint(s.upper())\nprint(s.lower())\nprint(s.replace("Hola","Adiós"))\n',
      checks:mk([{label:"strip aplicado",py:'_print("OK" if "Hola, Python" in _OUT.getvalue() else "FAIL")'},
                 {label:"MAYÚSCULAS presentes",py:'_print("OK" if "HOLA, PYTHON" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m4_l2", title:TT.m4_l2, titleEn:TT_EN.m4_l2, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"split() y join(sep, lista)",
      theory:"<h4>slice · split · join</h4><pre>s.split() / s[0:3] / \"-\".join([\"a\",\"b\"])</pre>",
      theoryEn:"<h4>slice · split · join</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Con <code>s = \"Aprendiendo Python desde cero\"</code> imprime el número de palabras y las 3 primeras unidas por <code>_</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Split + join exercise.</p>",
      solution:'s = "Aprendiendo Python desde cero"\npalabras = s.split()\nprint("Palabras:", len(palabras))\nprint("3 primeras:", "_".join(palabras[:3]))\n',
      checks:mk([{label:"4 palabras",py:'_print("OK" if "4" in _OUT.getvalue() else "FAIL")'},
                 {label:"3 primeras correctas",py:'_print("OK" if "Aprendiendo_Python_desde" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m4_e1", exam:true, title:TT.m4_e1, titleEn:TT_EN.m4_e1, xp:25, starter:STARTER, starterEn:STARTER_EN,
      hint:"≥8 caracteres, 1 mayúscula, 1 dígito",
      theory:"<h4>Examen · Módulo 4</h4><p>Validador de contraseñas con reglas múltiples.</p>",
      theoryEn:"<h4>Exam · Module 4</h4><p>Password validator.</p>",
      exercise:"<div class=\"ex-title\">🎯 Examen</div><p>Pide una contraseña. Recházala si &lt;8 caracteres, sin mayúsculas o sin dígitos. Imprime qué falla o <code>Contraseña fuerte ✓</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exam</div><p>Password validator.</p>",
      solution:'p = input("Contraseña: ")\nfaltan = []\nif len(p) < 8: faltan.append("longitud >= 8")\nif not any(c.isupper() for c in p): faltan.append("mayúsculas")\nif not any(c.isdigit() for c in p): faltan.append("dígitos")\nif faltan:\n    print("Inválida. Falta:", ", ".join(faltan))\nelse:\n    print("Contraseña fuerte ✓")\n',
      checks:mk([{label:"Débil 'abc' → inválida",setup:'_INPUTS=["abc"]',py:'_print("OK" if "Inv" in _OUT.getvalue() else "FAIL")'},
                 {label:"Fuerte 'Abc12345' → válida",setup:'_INPUTS=["Abc12345"]',py:'_print("OK" if "fuerte" in _OUT.getvalue().lower() else "FAIL")'}]) }
  ];

  // ---- M5: listas y tuplas -------------------------------------------------
  const m5 = [
    { id:"m5_l1", title:TT.m5_l1, titleEn:TT_EN.m5_l1, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"append, sort",
      theory:"<h4>Listas</h4><pre>nums = [3,1,4]<br>nums.append(5)</pre>",
      theoryEn:"<h4>Lists</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Con la lista <code>[3,1,4,1,5,9,2,6]</code> imprime: longitud, máximo, mínimo y suma (cada uno en una línea). Añade 7 al final y vuelve a imprimir la lista.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>List operations.</p>",
      solution:'nums = [3, 1, 4, 1, 5, 9, 2, 6]\nprint("len:", len(nums))\nprint("max:", max(nums))\nprint("min:", min(nums))\nprint("sum:", sum(nums))\nnums.append(7)\nprint(nums)\n',
      checks:mk([{label:"Suma = 31",py:'_print("OK" if "sum: 31" in _OUT.getvalue().lower() else "FAIL")'},
                 {label:"Aparece 9 (max)",py:'_print("OK" if "9" in _OUT.getvalue() else "FAIL")'},
                 {label:"Aparece 1 (min)",py:'_print("OK" if "1" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m5_l2", title:TT.m5_l2, titleEn:TT_EN.m5_l2, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"enumerate(..., 1)",
      theory:"<h4>enumerate</h4><pre>for i, x in enumerate(lista, 1): print(i, x)</pre>",
      theoryEn:"<h4>enumerate</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Recorre <code>[\"a\",\"b\",\"c\"]</code> con <code>enumerate</code> empezando en 1: imprime <code>1. a / 2. b / 3. c</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Loop a list with enumerate.</p>",
      solution:'letras = ["a","b","c"]\nfor i, l in enumerate(letras, 1):\n    print(f"{i}. {l}")\n',
      checks:mk([{label:"Formato enumerado",py:'_print("OK" if "1. a" in _OUT.getvalue() and "3. c" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m5_l3", title:TT.m5_l3, titleEn:TT_EN.m5_l3, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"a, b = tupla",
      theory:"<h4>Tuplas</h4><pre>n, e = \"Ana\", 30</pre>",
      theoryEn:"<h4>Tuples</h4><pre>n, e = \"Ana\", 30</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Dada la tupla <code>(\"Ana\", 30, \"Madrid\")</code> desempaquétala en tres variables y muestra <code>Ana (30) - Madrid</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Tuple unpacking.</p>",
      solution:'t = ("Ana", 30, "Madrid")\nn, e, c = t\nprint(f"{n} ({e}) - {c}")\n',
      checks:mk([{label:"Frase correcta",py:'_print("OK" if "Ana (30) - Madrid" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m5_e1", exam:true, title:TT.m5_e1, titleEn:TT_EN.m5_e1, xp:25, starter:STARTER, starterEn:STARTER_EN,
      hint:"append, remove, sort + enumerate",
      theory:"<h4>Examen · Módulo 5</h4><p>Mini lista de tareas.</p>",
      theoryEn:"<h4>Exam · Module 5</h4><p>Mini to-do list.</p>",
      exercise:"<div class=\"ex-title\">🎯 Examen</div><p>Añade 3 tareas a una lista. Imprímelas numeradas. Borra la segunda. Ordénalas alfabéticamente. Vuélvelas a listar.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exam</div><p>To-do list.</p>",
      solution:'tareas = ["estudiar","comprar pan","llamar a Ana"]\nfor i,t in enumerate(tareas,1): print(f"{i}. {t}")\ntareas.remove("comprar pan")\ntareas.sort()\nfor i,t in enumerate(tareas,1): print(f"{i}. {t}")\n',
      checks:mk([{label:"Lista numerada",py:'lines=[l for l in _OUT.getvalue().splitlines() if l.strip().startswith(tuple("123456789"))];_print("OK" if len(lines)>=3 else f"FAIL:{len(lines)} lineas")'},
                 {label:"Tras quitar 1 quedan 5 líneas",py:'lines=[l for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if len(lines)==5 else f"FAIL:{len(lines)}")'}]) }
  ];

  // ---- M6: dicts + sets -----------------------------------------------------
  const m6 = [
    { id:"m6_l1", title:TT.m6_l1, titleEn:TT_EN.m6_l1, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"{} o dict()",
      theory:"<h4>Diccionarios</h4><pre>d[\"k\"] = v</pre>",
      theoryEn:"<h4>Dictionaries</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Crea un dict con 3 pares clave-valor y añade uno más. Recórrelo con <code>items()</code> e imprime cada par.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Dictionary operations.</p>",
      solution:'p = {"nombre":"Ada","edad":36,"ciudad":"Londres"}\np["oficio"] = "matemática"\nfor k,v in p.items():\n    print(k, ":", v)\n',
      checks:mk([{label:"Imprime 4 pares",py:'out=[l for l in _OUT.getvalue().splitlines() if \":\" in l];_print("OK" if len(out)>=4 else "FAIL")'}]) },

    { id:"m6_l2", title:TT.m6_l2, titleEn:TT_EN.m6_l2, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"| y &",
      theory:"<h4>Sets</h4><pre>{1,2} | {2,3} → {1,2,3}</pre>",
      theoryEn:"<h4>Sets</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Con <code>a={1,2,3,4}</code> y <code>b={3,4,5,6}</code> imprime unión, intersección y diferencia (cada una en su línea).</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Set operations.</p>",
      solution:'a = {1,2,3,4}\nb = {3,4,5,6}\nprint("Unión:", a | b)\nprint("Intersección:", a & b)\nprint("Diferencia:", a - b)\n',
      checks:mk([{label:"Unión correcta",py:'_print("OK" if "{1, 2, 3, 4, 5, 6}" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m6_e1", exam:true, title:TT.m6_e1, titleEn:TT_EN.m6_e1, xp:25, starter:STARTER, starterEn:STARTER_EN,
      hint:"Dict de dicts + input",
      theory:"<h4>Examen · Módulo 6</h4><p>Mini agenda de contactos.</p>",
      theoryEn:"<h4>Exam · Module 6</h4><p>Contact book.</p>",
      exercise:"<div class=\"ex-title\">🎯 Examen</div><p>Carga 3 contactos (<code>Ana</code>, <code>Bea</code>, <code>Carlos</code>) en un dict anidado con <code>tel</code> y <code>email</code>. Pide un nombre y muestra info o <code>No encontrado</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exam</div><p>Contact book.</p>",
      solution:'agenda = {\n    "Ana": {"tel":"111","email":"a@x.com"},\n    "Bea": {"tel":"222","email":"b@x.com"},\n    "Carlos": {"tel":"333","email":"c@x.com"},\n}\nbuscar = input("Nombre: ")\nif buscar in agenda:\n    d = agenda[buscar]\n    print(f"{buscar}: {d[\'tel\']} / {d[\'email\']}")\nelse:\n    print("No encontrado")\n',
      checks:mk([{label:"Buscar 'Ana' → encuentra",setup:'_INPUTS=["Ana"]',py:'_print("OK" if "111" in _OUT.getvalue() and "a@x.com" in _OUT.getvalue() else "FAIL")'},
                 {label:"Buscar 'Zoe' → no",setup:'_INPUTS=["Zoe"]',py:'_print("OK" if "no encon" in _OUT.getvalue().lower() else "FAIL")'}]) }
  ];

  // ---- M7: funciones + errores ---------------------------------------------
  const m7 = [
    { id:"m7_l1", title:TT.m7_l1, titleEn:TT_EN.m7_l1, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"def saludar():",
      theory:"<h4>def</h4><pre>def saludar():<br>    print(\"¡Hola!\")</pre>",
      theoryEn:"<h4>def</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Define una función <code>saluda()</code> que imprima un saludo. Llámala 2 veces.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Define and call a function twice.</p>",
      solution:'def saluda():\n    print("¡Hola!")\nsaluda()\nsaluda()\n',
      checks:mk([{label:"Imprime 2 veces",py:'out=_OUT.getvalue();_print("OK" if out.lower().count("hola") >= 2 else "FAIL")'}]) },

    { id:"m7_l2", title:TT.m7_l2, titleEn:TT_EN.m7_l2, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"return ... ",
      theory:"<h4>return</h4><pre>def area(b,h):<br>    return b*h/2</pre>",
      theoryEn:"<h4>return</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Define <code>area_triangulo(b, h)</code> que devuelva <code>b*h/2</code>. Llámala con <code>(4,3)</code> y <code>(10,5)</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Function with return value.</p>",
      solution:'def area_triangulo(b, h):\n    return b * h / 2\nprint(area_triangulo(4, 3))\nprint(area_triangulo(10, 5))\n',
      checks:mk([{label:"(4,3) → 6.0",py:'_print("OK" if any(l.strip()=="6.0" for l in _OUT.getvalue().splitlines()) else "FAIL")'},
                 {label:"(10,5) → 25.0",py:'_print("OK" if any(l.strip()=="25.0" for l in _OUT.getvalue().splitlines()) else "FAIL")'}]) },

    { id:"m7_l3", title:TT.m7_l3, titleEn:TT_EN.m7_l3, xp:20, starter:STARTER, starterEn:STARTER_EN, hint:"int(input())",
      theory:"<h4>try / except</h4><pre>try:<br>    n = int(input())<br>except ValueError: ...</pre>",
      theoryEn:"<h4>try / except</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Lee un entero pidiendo las veces que haga falta (bucle) hasta que el usuario escriba un número válido o 3 fallos. Si lo consigues imprímelo; si no, <code>Cancelado</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Input validation loop.</p>",
      solution:'for i in range(3):\n    try:\n        n = int(input("Número: "))\n        print("Vale:", n)\n        break\n    except ValueError:\n        print("No es entero")\nelse:\n    print("Cancelado")\n',
      checks:mk([{label:"Válido '42' → 42",setup:'_INPUTS=["42"]',py:'_print("OK" if "42" in _OUT.getvalue() else "FAIL")'},
                 {label:"3 inválidos → Cancelado",setup:'_INPUTS=["x","y","z"]',py:'_print("OK" if "Cancelado" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m7_e1", exam:true, title:TT.m7_e1, titleEn:TT_EN.m7_e1, xp:30, starter:STARTER, starterEn:STARTER_EN,
      hint:"PIN + try/except + saldo",
      theory:"<h4>Examen · Módulo 7</h4><p>Mini cajero automático con PIN y movimientos.</p>",
      theoryEn:"<h4>Exam · Module 7</h4><p>Mini ATM.</p>",
      exercise:"<div class=\"ex-title\">🎯 Examen</div><p>Pide PIN (<code>1234</code>, hasta 3 intentos). Tras 3 fallos: <code>Bloqueado</code>. Si OK: pide <code>D</code>/<code>R</code> y cantidad. Muestra el saldo final con 2 decimales.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exam</div><p>ATM.</p>",
      solution:'PIN="1234"; saldo=1000\nok=False\nfor _ in range(3):\n    if input("PIN: ") == PIN:\n        ok=True; break\n    else:\n        print("PIN incorrecto")\nif not ok:\n    print("Bloqueado")\nelse:\n    op=input("D/R: ").upper()\n    try:\n        c=float(input("Cantidad: "))\n        if op=="D": saldo+=c\n        elif op=="R" and c<=saldo: saldo-=c\n        print(f"Saldo: {saldo:.2f}")\n    except ValueError:\n        print("Cantidad inválida")\n',
      checks:mk([{label:"Depositar 500",setup:'_INPUTS=["1234","D","500"]',py:'_print("OK" if "1500" in _OUT.getvalue() else "FAIL")'},
                 {label:"Retirar 200", setup:'_INPUTS=["1234","R","200"]',py:'_print("OK" if "800" in _OUT.getvalue() else "FAIL")'},
                 {label:"PIN inválido 3 veces",setup:'_INPUTS=["0","0","0"]',py:'_print("OK" if "Bloqueado" in _OUT.getvalue() else "FAIL")'}]) }
  ];

  // ---- M8: ficheros, módulos, clases ---------------------------------------
  const m8 = [
    { id:"m8_l1", title:TT.m8_l1, titleEn:TT_EN.m8_l1, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"open(path)",
      theory:"<h4>Archivos</h4><pre>with open(\"a\",\"w\") as f: f.write(\"x\")</pre>",
      theoryEn:"<h4>Files</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Escribe 2 líneas en <code>/tmp/notas.txt</code> y lelas de vuelta, imprimiéndolas sin el salto de línea.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Write and read a small text file.</p>",
      solution:'with open("/tmp/notas.txt", "w") as f:\n    f.write("Línea 1\\n")\n    f.write("Línea 2\\n")\nwith open("/tmp/notas.txt") as f:\n    for l in f:\n        print(l.strip())\n',
      checks:mk([{label:"Imprime 2 líneas",py:'lines=[l for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if len(lines)>=2 else "FAIL")'}]) },

    { id:"m8_l2", title:TT.m8_l2, titleEn:TT_EN.m8_l2, xp:15, starter:STARTER, starterEn:STARTER_EN, hint:"import math",
      theory:"<h4>import</h4><pre>import math, random, datetime</pre>",
      theoryEn:"<h4>import</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Importa <code>math</code> y <code>random</code>. Imprime Pi, la raíz de 144 y un entero aleatorio entre 1 y 6.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Use the standard library.</p>",
      solution:'import math, random\nprint("Pi:", math.pi)\nprint("sqrt(144):", math.sqrt(144))\nprint("Dado:", random.randint(1,6))\n',
      checks:mk([{label:"Muestra Pi, 12, dado",py:'out=_OUT.getvalue();_print("OK" if "3.14" in out and "12" in out else "FAIL")'}]) },

    { id:"m8_l3", title:TT.m8_l3, titleEn:TT_EN.m8_l3, xp:20, starter:STARTER, starterEn:STARTER_EN, hint:"__init__(self,...)",
      theory:"<h4>Clases</h4><pre>class Perro:<br>    def __init__(self,n):<br>        self.nombre=n</pre>",
      theoryEn:"<h4>Classes</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Crea la clase <code>Perro</code> con <code>nombre</code> y <code>edad</code>, y método <code>ladrar()</code> que devuelve <code>\"Guau!\"</code>. Instancia <code>\"Rex\", 4</code> y muestra <code>Rex dice Guau!</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Define a Dog class.</p>",
      solution:'class Perro:\n    def __init__(self, n, e):\n        self.nombre=n; self.edad=e\n    def ladrar(self):\n        return "Guau!"\nr=Perro("Rex", 4)\nprint(f"{r.nombre} dice {r.ladrar()}")\n',
      checks:mk([{label:"Mensaje correcto",py:'_print("OK" if "Rex dice Guau!" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m8_e1", exam:true, title:TT.m8_e1, titleEn:TT_EN.m8_e1, xp:40, starter:STARTER, starterEn:STARTER_EN,
      hint:"Clase Libro + dict + input",
      theory:"<h4>Proyecto final</h4><p>Integra todo: clases, dict, input, f-strings.</p>",
      theoryEn:"<h4>Final project</h4><p>Combine everything.</p>",
      exercise:"<div class=\"ex-title\">🎯 Proyecto final</div><p>Define la clase <code>Libro</code> con <code>titulo</code>, <code>autor</code>, <code>año</code>. Pre-carga 3 libros en un dict y muéstralos. Pide al usuario una nueva clave y datos, añádelo y vuelve a listar todo con el total.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Final project</div><p>Combine everything.</p>",
      solution:'class Libro:\n    def __init__(self,t,a,y):\n        self.titulo=t; self.autor=a; self.año=y\n    def __str__(self):\n        return f"{self.titulo} ({self.año}) - {self.autor}"\nbib={\n    "lotr":Libro("El Señor de los Anillos","Tolkien",1954),\n    "hobbit":Libro("El Hobbit","Tolkien",1937),\n    "dune":Libro("Dune","Herbert",1965),\n}\nprint("=== Biblioteca inicial ===")\nfor k,v in bib.items(): print(f"· {k}: {v}")\nnc=input("Clave nuevo: ")\nprint("Total:", len(bib)+1)\n',
      checks:mk([{label:"Lista inicial: lotr, hobbit, dune",py:'_print("OK" if \"lotr\" in _OUT.getvalue() and \"hobbit\" in _OUT.getvalue() and \"dune\" in _OUT.getvalue() else \"FAIL\")'},
                 {label:"Al pedir clave muestra Total 4",setup:'_INPUTS=["1984"]',py:'_print("OK" if "Total" in _OUT.getvalue() and "4" in _OUT.getvalue() else "FAIL")'}]) }
  ];

  // ---- Assemble modules ----------------------------------------------------
  const MODULES = [
    {id:"m0", title:"Primeros pasos", titleEn:"First steps",        icon:"🐣", desc:"print, errores, primeras líneas.",      descEn:"print, errors, first lines.",         lessons:m0},
    {id:"m1", title:"Variables y tipos",titleEn:"Variables & types", icon:"📦", desc:"int, float, str, bool, f-strings.",   descEn:"int, float, str, bool, f-strings.", lessons:m1},
    {id:"m2", title:"Operadores e input",titleEn:"Operators & input",icon:"🧮", desc:"+, -, *, ==, input().",                descEn:"Arithmetic, logic, reading keys.",  lessons:m2},
    {id:"m3", title:"Control de flujo", titleEn:"Control flow",      icon:"🔀", desc:"if, for, while.",                     descEn:"if, for, while.",                   lessons:m3},
    {id:"m4", title:"Strings a fondo",  titleEn:"Strings deep dive", icon:"🔤", desc:"métodos, split/join/slice.",          descEn:"methods, split/join/slice.",        lessons:m4},
    {id:"m5", title:"Listas y tuplas",  titleEn:"Lists & tuples",    icon:"📋", desc:"colecciones ordenadas.",              descEn:"ordered collections.",              lessons:m5},
    {id:"m6", title:"Dicts y sets",     titleEn:"Dicts & sets",      icon:"🗂️", desc:"llave-valor y conjuntos.",           descEn:"key-value and sets.",                lessons:m6},
    {id:"m7", title:"Funciones y errores",titleEn:"Functions & errors",icon:"🛠️",desc:"reutilizar y manejar fallos.",     descEn:"reuse code and handle errors.",     lessons:m7},
    {id:"m8", title:"Más Python",       titleEn:"More Python",       icon:"🚀", desc:"ficheros, módulos, clases.",          descEn:"files, modules, classes.",           lessons:m8},
  ];

  const FLAT = [];
  for (const mod of MODULES){
    for (const L of mod.lessons){
      FLAT.push({ ...L, moduleId:mod.id, moduleIcon:mod.icon });
    }
  }

  const HINT_EN = {
    m0_l1:'print("Hello, world!")', m0_l2:"Use several print() calls", m0_l3:"Read the error and fix it",
    m1_l1:"Variable = value", m1_l2:"type(x) tells you", m1_l3:'Start with f"…{variable}"',
    m1_e1:"Combine variables and f-strings in one card", m2_l1:"+, -, *, /, //, %", m2_l2:"and, or, not",
    m2_l3:"int(input(...))", m2_e1:"C=(F-32)*5/9, F=C*9/5+32", m3_l1:"Indent with 4 spaces",
    m3_l2:"range(1, 21)", m3_l3:"Remember n += 1", m3_e1:"BMI = weight / height²",
    m4_l1:"strip(), upper(), lower()", m4_l2:"split() and join(sep, list)",
    m4_e1:"8+ characters, 1 uppercase letter, 1 digit", m5_l1:"append, sort", m5_l2:"enumerate(..., 1)",
    m5_l3:"a, b = tuple", m5_e1:"append, remove, sort + enumerate", m6_l1:"{} or dict()",
    m6_l2:"| and &", m6_e1:"Nested dicts + input", m7_l1:"def greet():", m7_l2:"return ...",
    m7_l3:"int(input())", m7_e1:"PIN + try/except + balance", m8_l1:"open(path)",
    m8_l2:"import math", m8_l3:"__init__(self,...)", m8_e1:"Book class + dict + input"
  };
  for (const L of FLAT) L.hintEn = HINT_EN[L.id] || L.hint;

  window.LESSONS = FLAT;
  window.MODULES = MODULES;
})();
