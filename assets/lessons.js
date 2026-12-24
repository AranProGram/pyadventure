/* =============================================================================
   PyVenture · lessons database
   - Editors are EMPTY by default (just a comment hint) so the student writes
     code from scratch.
   - Every lesson has a `checks` array; each check prints "OK" to pass.
   ===========================================================================*/

(function(){

  // ---- bilingual titles ----------------------------------------------------
  const TT = {
    /* module ~ first letters */
    m0_l1:"Tu primer programa",     m0_l2:"Saludar al mundo",     m0_l3:"Errores que enseñan",
    m1_l1:"Variables y nombres",    m1_l2:"Tipos de datos",        m1_l3:"f-strings",               m1_e1:"Práctica · Tarjeta de presentación",
    m2_l1:"Aritmética",             m2_l2:"Comparaciones y lógica",m2_l3:"Pedir datos al usuario",  m2_e1:"Práctica · Conversor de temperatura",
    m3_l1:"if / elif / else",       m3_l2:"Bucles for",            m3_l3:"Bucles while",            m3_e1:"Práctica · Calculadora de IMC",
    m4_l1:"Manipular cadenas",      m4_l2:"Slice, split, join",    m4_e1:"Práctica · Validador de contraseñas",
    m5_l1:"Listas",                 m5_l2:"Recorrer listas",       m5_l3:"Tuplas y desempaquetado", m5_e1:"Práctica · Lista de tareas",
    m6_l1:"Diccionarios",           m6_l2:"Conjuntos (sets)",      m6_e1:"Práctica · Agenda de contactos",
    m7_l1:"Funciones",              m7_l2:"Parámetros y retorno",  m7_l3:"try/except",              m7_e1:"Práctica · Cajero automático",
    m8_l1:"Leer y escribir archivos",m8_l2:"Módulos y librerías",  m8_l3:"Clases y objetos",        m8_e1:"Proyecto final · El gran programa"
  };
  const TT_EN = {
    m0_l1:"Your first program",     m0_l2:"Say hello to the world",m0_l3:"Errors that teach",
    m1_l1:"Variables & names",      m1_l2:"Data types",            m1_l3:"f-strings",                m1_e1:"Practice · ID card",
    m2_l1:"Arithmetic",             m2_l2:"Comparisons & logic",   m2_l3:"Reading user input",       m2_e1:"Practice · Temperature converter",
    m3_l1:"if / elif / else",       m3_l2:"for loops",             m3_l3:"while loops",              m3_e1:"Practice · BMI calculator",
    m4_l1:"Manipulating strings",   m4_l2:"Slice, split, join",    m4_e1:"Practice · Password validator",
    m5_l1:"Lists",                  m5_l2:"Iterating lists",       m5_l3:"Tuples & unpacking",       m5_e1:"Practice · To-do list",
    m6_l1:"Dictionaries",           m6_l2:"Sets",                  m6_e1:"Practice · Contact book",
    m7_l1:"Functions",              m7_l2:"Parameters & return",   m7_l3:"try/except",               m7_e1:"Practice · ATM machine",
    m8_l1:"Reading & writing files",m8_l2:"Modules & libraries",   m8_l3:"Classes & objects",        m8_e1:"Final project · The big program"
  };

  // Starter is intentionally almost EMPTY so the user writes code from scratch.
  const STARTER = "# Escribe tu solución desde cero.\n# Ejecuta con ▶ cuando quieras probar.\n";
  const STARTER_EN = "# Write your solution from scratch.\n# Hit ▶ Run to try it out.\n";

  function mk(arr){ return arr.map(c => ({ label:c.label, py:c.py, setup:c.setup||"" })); }


  // The prompt and the Python checks share the same literal values.
  // Mutable collections can have a different expected state after the task.
  function fixed(values, es, en, expected, after = {}, extra = []) {
    const checks = Object.entries(values).map(([name,initial])=>{
      const value = after[name] ?? initial;
      return {label:name, labelEn:name, field:true, setup:extra[0]?.setup || "", py:
        `_value = globals.get("${name}")
_expected = ${value}
if "${name}" not in globals:
    _print("FAIL:missing")
elif type(_value) is not type(_expected):
    _print("FAIL:type:" + type(_expected).__name__)
else:
    _print("OK" if _value == _expected else "FAIL:value")`};
    });
    if (expected) checks.push({
      label:"Salida en el orden indicado", labelEn:"Output in the specified order",
      py:`_print("OK" if _OUT.getvalue().splitlines() == ${JSON.stringify(expected.split("\n"))} else "FAIL")`
    });
    return {task:[es,en],values,expected,checks:checks.concat(extra)};
  }

  // ---- M0: primeros pasos ---------------------------------------------------
  const m0 = [
    { id:"m0_l1", title:TT.m0_l1, titleEn:TT_EN.m0_l1, xp:10, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Empezamos</h4><p>Python es un lenguaje de programación famoso por ser <b>fácil de leer</b> y <b>divertido</b>. Un programa es una lista de instrucciones que se ejecutan en orden.</p><p>La orden más básica es <code>print()</code>: muestra texto en pantalla.</p><pre>print(\"¡Hola, mundo!\")</pre><p>El texto va entre comillas. Sin ellas Python pensaría que es una variable.</p>",
      theoryEn:"<h4>Let's begin</h4><p>Python is famous for being <b>readable</b> and <b>fun</b>. A program is a list of instructions executed in order.</p><p>The most basic command is <code>print()</code>: it shows text on screen.</p><pre>print(\"Hello, world!\")</pre><p>Text must be quoted. Without quotes Python thinks it's a variable.</p>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Escribe un programa que imprima exactamente <code>¡Hola, mundo!</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Write a program that prints exactly <code>Hello, world!</code>.</p>",
      checks:mk([{label:"Imprime una frase",py:'out=_OUT.getvalue().strip().lower();_print("OK" if "hola" in out else f"FAIL:{out!r}")'}]) },

    { id:"m0_l2", title:TT.m0_l2, titleEn:TT_EN.m0_l2, xp:10, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Varias líneas</h4><p>Cada <code>print()</code> añade un salto de línea al final.</p><pre>print(\"uno\")<br>print(\"dos\")<br>print(\"tres\")</pre>",
      theoryEn:"<h4>Multiple lines</h4><p>Every <code>print()</code> ends with a newline.</p><pre>print(\"one\")</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Imprime tres líneas: un nombre ficticio, una edad y un hobby. Sólo con prints, sin variables.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Print 3 lines: a fictional name, age and hobby. Only prints, no variables.</p>",
      checks:mk([{label:"Imprime 3 líneas no vacías",py:'lines=[l for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if len(lines)==3 else f"FAIL:{len(lines)} lineas")'}]) },

    { id:"m0_l3", title:TT.m0_l3, titleEn:TT_EN.m0_l3, xp:10, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Errores que enseñan</h4><p>Cuando algo falla, Python muestra un <b>traceback</b> con la línea y el motivo.</p><pre>NameError: name 'hola' is not defined</pre><p>Tipos comunes: <code>SyntaxError</code>, <code>NameError</code>, <code>TypeError</code>.</p>",
      theoryEn:"<h4>Errors that teach</h4><p>When something fails, Python shows a <b>traceback</b> with the exact line.</p>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Imprime la frase <code>Ya sé leer errores</code> sin que Python lance ninguna excepción.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Print <code>Ya sé leer errores</code> without any Python exception.</p>",
      checks:mk([{label:"Sin excepciones",py:'out=_OUT.getvalue();_print("OK" if "errores" in out else f"FAIL:{out!r}")'}]) }
  ];

  // ---- M1: variables --------------------------------------------------------
  const m1 = [
    { id:"m1_l1", title:TT.m1_l1, titleEn:TT_EN.m1_l1, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Variables</h4><pre>nombre = \"Ada\"<br>edad = 36<br>altura = 1.68</pre><p>Se imprimen separándolas con comas.</p>",
      theoryEn:"<h4>Variables</h4><pre>name = \"Ada\"<br>age = 36</pre>",
      ...fixed({"nombre": "\"Ada\"", "edad": "36", "altura": "1.68"},
        "Crea estas tres variables y muestra sus valores en una línea, separados por espacios. Usa texto para el nombre, un entero para la edad y un decimal para la altura.",
        "Create these three variables and print their values on one line separated by spaces. Use a string for the name, an integer for age and a float for height.",
        "Ada 36 1.68") },

    { id:"m1_l2", title:TT.m1_l2, titleEn:TT_EN.m1_l2, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Tipos básicos</h4><ul><li><b>int</b> — <code>42</code></li><li><b>float</b> — <code>3.14</code></li><li><b>str</b> — <code>\"hola\"</code></li><li><b>bool</b> — <code>True</code>, <code>False</code></li></ul>",
      theoryEn:"<h4>Basic types</h4><ul><li>int, float, str, bool</li></ul>",
      ...fixed({"entero": "42", "decimal": "3.14", "texto": "\"hola\"", "activo": "True"},
        "Crea las cuatro variables. Imprime el resultado de type() para cada una, en el orden de la tabla y en líneas distintas.",
        "Create all four variables. Print the result of type() for each in table order, one per line.",
        "<class 'int'>\n<class 'float'>\n<class 'str'>\n<class 'bool'>") },

    { id:"m1_l3", title:TT.m1_l3, titleEn:TT_EN.m1_l3, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>f-strings</h4><pre>nombre = \"Ana\"<br>print(f\"Hola, {nombre}\")</pre>",
      theoryEn:"<h4>f-strings</h4><pre>print(f\"Hi, {name}\")</pre>",
      ...fixed({"nombre": "\"Ana\"", "edad": "29"},
        "Usa las dos variables en una f-string. Calcula la edad dentro de cinco años sin cambiar el valor de edad.",
        "Use both variables in an f-string. Calculate the age in five years without changing edad.",
        "Ana, en 5 años tendrás 34.") },

    { id:"m1_e1", practice:true, title:TT.m1_e1, titleEn:TT_EN.m1_e1, xp:30, starter:STARTER, starterEn:STARTER_EN,

      theory:"<h4>Práctica de módulo</h4><p>Integra variables, tipos y f-strings en una tarjeta de identificación en 6 líneas.</p>",
      theoryEn:"<h4>Module practice</h4><p>Combine variables, types and f-strings.</p>",
      ...fixed({"nombre": "\"Ada Lovelace\"", "edad": "36", "ciudad": "\"Londres\"", "oficio": "\"Matemática\""},
        "Crea las cuatro variables e imprime la tarjeta en seis líneas. Respeta los bordes, los espacios y las tildes.",
        "Create all four variables and print the six-line card. Match the borders, spacing and accents.",
        "╔══════════════════════════════╗\n║ Nombre: Ada Lovelace\n║ Edad:   36 años\n║ Ciudad: Londres\n║ Oficio: Matemática\n╚══════════════════════════════╝") }
  ];

  // ---- M2: operadores + input ----------------------------------------------
  const m2 = [
    { id:"m2_l1", title:TT.m2_l1, titleEn:TT_EN.m2_l1, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Aritmética</h4><pre>+ - * / // % **</pre>",
      theoryEn:"<h4>Arithmetic</h4><pre>+ - * / // % **</pre>",
      ...fixed({"a": "17", "b": "5"},
        "Crea a y b. Imprime la suma, la resta, el producto, la división real, la división entera, el resto y el cuadrado de a, en ese orden.",
        "Create a and b. Print their sum, difference, product, division, floor division, remainder and the square of a in that order.",
        "22\n12\n85\n3.4\n3\n2\n289") },

    { id:"m2_l2", title:TT.m2_l2, titleEn:TT_EN.m2_l2, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Lógica</h4><pre>if a &gt; 0 and b &gt; 0: print(\"ambos + \")</pre>",
      theoryEn:"<h4>Logic</h4><pre>if a &gt; 0 and b &gt; 0: ...</pre>",
      ...fixed({"edad": "20", "carnet": "True"},
        "Si edad es al menos 18 y carnet es verdadero, imprime Puedes conducir. En caso contrario, imprime No puedes. Usa un booleano sin comillas.",
        "If edad is at least 18 and carnet is true, print Puedes conducir. Otherwise print No puedes. Use an unquoted boolean.",
        "Puedes conducir") },

    { id:"m2_l3", title:TT.m2_l3, titleEn:TT_EN.m2_l3, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>input()</h4><pre>nac = input(\"Año: \")<br>anio = int(nac)</pre>",
      theoryEn:"<h4>input()</h4><pre>n = int(input())</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Pide el <b>año de nacimiento</b> y muestra <code>Tienes X años.</code> (X siendo 2026 - año).</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Ask for birth year and show the age in 2026.</p>",
      checks:mk([{label:"Input 2000 → 26 años",setup:'_INPUTS = ["2000"]',py:'_print("OK" if "Tienes 26 años." in _OUT.getvalue() else "FAIL")'},
                 {label:"Input 1990 → 36 años",setup:'_INPUTS = ["1990"]',py:'_print("OK" if "Tienes 36 años." in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m2_e1", practice:true, title:TT.m2_e1, titleEn:TT_EN.m2_e1, xp:30, starter:STARTER, starterEn:STARTER_EN,

      theory:"<h4>Práctica de módulo</h4><p>Combina <code>input()</code> y aritmética en un conversor de temperatura bidireccional.</p>",
      theoryEn:"<h4>Module practice</h4><p>Bidirectional temperature converter.</p>",
      exercise:"<div class=\"ex-title\">🎯 Práctica</div><p>Pide primero <code>F</code> o <code>C</code> y luego un valor. Si F, convierte a Celsius; si C, a Fahrenheit. Muestra 2 decimales en el resultado.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Practice</div><p>Bidirectional temperature converter.</p>",
      checks:mk([{label:"F=100 → 37.78°C",setup:'_INPUTS = ["F","100"]',py:'_print("OK" if "37.78" in _OUT.getvalue() else "FAIL")'},
                 {label:"C=0 → 32.00°F",  setup:'_INPUTS = ["C","0"]',  py:'_print("OK" if "32.00" in _OUT.getvalue() else "FAIL")'}]) }
  ];

  // ---- M3: control de flujo -------------------------------------------------
  const m3 = [
    { id:"m3_l1", title:TT.m3_l1, titleEn:TT_EN.m3_l1, xp:20, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>if / elif / else</h4><pre>if nota &gt;= 9: print(\"sobresaliente\")</pre>",
      theoryEn:"<h4>if / elif / else</h4><pre>if score &gt;= 9: ...</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Pide una nota (0-10) y muestra: <b>Sobresaliente</b> (≥9), <b>Notable</b> (7-8), <b>Aprobado</b> (5-6), <b>Suspendido</b> (&lt;5).</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Score classifier.</p>",
      checks:mk([{label:"10 → Sobresaliente",setup:'_INPUTS=["10"]',py:'_print("OK" if "Sobresaliente" in _OUT.getvalue() else "FAIL")'},
                 {label:"5 → Aprobado",     setup:'_INPUTS=["5"]', py:'_print("OK" if "Aprobado" in _OUT.getvalue() else "FAIL")'},
                 {label:"3 → Suspendido",   setup:'_INPUTS=["3"]', py:'_print("OK" if "Suspendido" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m3_l2", title:TT.m3_l2, titleEn:TT_EN.m3_l2, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>for</h4><pre>for i in range(5): print(i)</pre>",
      theoryEn:"<h4>for</h4><pre>for i in range(5): ...</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Imprime los múltiplos de 3 entre 1 y 20, uno por línea (3 6 9 12 15 18).</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Print multiples of 3 between 1 and 20.</p>",
      checks:mk([{label:"Línea correcta",py:'lines=[l.strip() for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if lines==["3","6","9","12","15","18"] else f"FAIL:{lines!r}")'}]) },

    { id:"m3_l3", title:TT.m3_l3, titleEn:TT_EN.m3_l3, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>while</h4><pre>n = 1<br>while n &lt;= 5:<br>    print(n)<br>    n += 1</pre>",
      theoryEn:"<h4>while</h4><pre>while n &lt;= 5: ...</pre>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Con un <code>while</code>, imprime los números del 1 al 10, uno por línea.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Use while to print 1..10.</p>",
      checks:mk([{label:"1..10",py:'lines=[l.strip() for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if lines==[str(i) for i in range(1,11)] else f"FAIL:{lines!r}")'}]) },

    { id:"m3_e1", practice:true, title:TT.m3_e1, titleEn:TT_EN.m3_e1, xp:30, starter:STARTER, starterEn:STARTER_EN,

      theory:"<h4>Práctica de módulo</h4><p>Calculadora de IMC con categorías.</p>",
      theoryEn:"<h4>Module practice</h4><p>BMI calculator.</p>",
      exercise:"<div class=\"ex-title\">🎯 Práctica</div><p>Pide peso (kg) y altura (m), calcula IMC y clasifica: &lt;18.5 Bajo peso, &lt;25 Normal, &lt;30 Sobrepeso, ≥30 Obesidad. IMC con 2 decimales.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Practice</div><p>BMI calculator with categories.</p>",
      checks:mk([{label:"70kg 1.75m → 22.86 Normal",setup:'_INPUTS=["70","1.75"]',py:'_print("OK" if "22.86" in _OUT.getvalue() and "Normal" in _OUT.getvalue() else "FAIL")'},
                 {label:"90kg 1.70m → 31.14 Obesidad",setup:'_INPUTS=["90","1.70"]',py:'_print("OK" if "31.14" in _OUT.getvalue() and "Obesidad" in _OUT.getvalue() else "FAIL")'}]) }
  ];

  // ---- M4: strings ----------------------------------------------------------
  const m4 = [
    { id:"m4_l1", title:TT.m4_l1, titleEn:TT_EN.m4_l1, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Métodos</h4><pre>s.strip(), s.upper(), s.lower(), s.replace(a,b)</pre>",
      theoryEn:"<h4>Methods</h4><pre>s.strip(), s.upper(), ...</pre>",
      ...fixed({"s": "\"  Hola, Python  \""},
        "Conserva s con dos espacios a cada lado. A partir del texto sin espacios exteriores imprime cuatro versiones: original, mayúsculas, minúsculas y sustituyendo Hola por Adiós.",
        "Keep s with two spaces on each side. From the trimmed text print four versions in order — original, uppercase, lowercase and Hola replaced by Adiós.",
        "Hola, Python\nHOLA, PYTHON\nhola, python\nAdiós, Python") },

    { id:"m4_l2", title:TT.m4_l2, titleEn:TT_EN.m4_l2, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>slice · split · join</h4><pre>s.split() / s[0:3] / \"-\".join([\"a\",\"b\"])</pre>",
      theoryEn:"<h4>slice · split · join</h4>",
      ...fixed({"s": "\"Aprendiendo Python desde cero\""},
        "Conserva la frase en s. Imprime el número de palabras y, en otra línea, las tres primeras unidas por guiones bajos.",
        "Keep the sentence in s. Print the word count, then the first three words joined by underscores on the next line.",
        "4\nAprendiendo_Python_desde") },

    { id:"m4_e1", practice:true, title:TT.m4_e1, titleEn:TT_EN.m4_e1, xp:25, starter:STARTER, starterEn:STARTER_EN,

      theory:"<h4>Práctica de módulo</h4><p>Validador de contraseñas con reglas múltiples.</p>",
      theoryEn:"<h4>Module practice</h4><p>Password validator.</p>",
      exercise:"<div class=\"ex-title\">🎯 Práctica</div><p>Pide una contraseña. Recházala si &lt;8 caracteres, sin mayúsculas o sin dígitos. Si falla, imprime <code>Inválida</code> seguido del motivo. Si cumple las reglas, imprime <code>Contraseña fuerte ✓</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Practice</div><p>Password validator.</p>",
      checks:mk([{label:"Débil 'abc' → inválida",setup:'_INPUTS=["abc"]',py:'_print("OK" if "Inv" in _OUT.getvalue() else "FAIL")'},
                 {label:"Fuerte 'Abc12345' → válida",setup:'_INPUTS=["Abc12345"]',py:'_print("OK" if "fuerte" in _OUT.getvalue().lower() else "FAIL")'}]) }
  ];

  // ---- M5: listas y tuplas -------------------------------------------------
  const m5 = [
    { id:"m5_l1", title:TT.m5_l1, titleEn:TT_EN.m5_l1, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Listas</h4><pre>nums = [3,1,4]<br>nums.append(5)</pre>",
      theoryEn:"<h4>Lists</h4>",
      ...fixed({"nums": "[3, 1, 4, 1, 5, 9, 2, 6]"},
        "Imprime la longitud, el máximo, el mínimo y la suma de nums sin etiquetas, uno por línea. Añade 7 al final de nums e imprime la lista actualizada.",
        "Print the length, maximum, minimum and sum of nums without labels, one per line. Append 7 to nums and print the updated list.",
        "8\n9\n1\n31\n[3, 1, 4, 1, 5, 9, 2, 6, 7]",
        {"nums": "[3, 1, 4, 1, 5, 9, 2, 6, 7]"}) },

    { id:"m5_l2", title:TT.m5_l2, titleEn:TT_EN.m5_l2, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>enumerate</h4><pre>for i, x in enumerate(lista, 1): print(i, x)</pre>",
      theoryEn:"<h4>enumerate</h4>",
      ...fixed({"letras": "[\"a\", \"b\", \"c\"]"},
        "Recorre letras con enumerate desde 1. Imprime un número, un punto, un espacio y la letra en cada línea.",
        "Loop through letras with enumerate starting at 1. Print a number, a period, a space and the letter on each line.",
        "1. a\n2. b\n3. c") },

    { id:"m5_l3", title:TT.m5_l3, titleEn:TT_EN.m5_l3, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Tuplas</h4><pre>n, e = \"Ana\", 30</pre>",
      theoryEn:"<h4>Tuples</h4><pre>n, e = \"Ana\", 30</pre>",
      ...fixed({"nombre": "\"Ana\"", "edad": "30", "ciudad": "\"Madrid\""},
        "Desempaqueta la tupla (\"Ana\", 30, \"Madrid\") en las tres variables de la tabla y muestra los datos con el formato indicado.",
        "Unpack (\"Ana\", 30, \"Madrid\") into the three variables below and display them in the specified format.",
        "Ana (30) - Madrid") },

    { id:"m5_e1", practice:true, title:TT.m5_e1, titleEn:TT_EN.m5_e1, xp:25, starter:STARTER, starterEn:STARTER_EN,

      theory:"<h4>Práctica de módulo</h4><p>Mini lista de tareas.</p>",
      theoryEn:"<h4>Module practice</h4><p>Mini to-do list.</p>",
      ...fixed({"tareas": "[\"Leer\", \"Pasear\", \"Estudiar\"]"},
        "Imprime las tareas numeradas desde 1. Elimina la segunda, ordena tareas alfabéticamente y vuelve a numerar desde 1.",
        "Print the tasks numbered from 1. Remove the second, sort tareas alphabetically and number the remaining tasks from 1.",
        "1. Leer\n2. Pasear\n3. Estudiar\n1. Estudiar\n2. Leer",
        {"tareas": "[\"Estudiar\", \"Leer\"]"}) }
  ];

  // ---- M6: dicts + sets -----------------------------------------------------
  const m6 = [
    { id:"m6_l1", title:TT.m6_l1, titleEn:TT_EN.m6_l1, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Diccionarios</h4><pre>d[\"k\"] = v</pre>",
      theoryEn:"<h4>Dictionaries</h4>",
      ...fixed({"puntos": "{\"Ana\": 8, \"Bea\": 6, \"Leo\": 9}"},
        "Añade la clave \"Eva\" con el entero 7 a puntos. Recorre el diccionario con items() e imprime cada par en orden de inserción.",
        "Add the key \"Eva\" with integer 7 to puntos. Loop through the dictionary with items() and print each pair in insertion order.",
        "Ana: 8\nBea: 6\nLeo: 9\nEva: 7",
        {"puntos": "{\"Ana\": 8, \"Bea\": 6, \"Leo\": 9, \"Eva\": 7}"}) },

    { id:"m6_l2", title:TT.m6_l2, titleEn:TT_EN.m6_l2, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Sets</h4><pre>{1,2} | {2,3} → {1,2,3}</pre>",
      theoryEn:"<h4>Sets</h4>",
      ...fixed({"a": "{1, 2, 3, 4}", "b": "{3, 4, 5, 6}"},
        "Imprime la unión, la intersección y la diferencia de a menos b, un conjunto por línea. El orden dentro de cada conjunto es libre.",
        "Print the union, intersection and difference of a minus b as sets on separate lines. Element order within sets does not matter.",
        null,
        {},
        [{"label": "Tres conjuntos correctos", "labelEn": "Three correct sets", "py": "import ast\n_print(\"OK\" if [ast.literal_eval(line) for line in _OUT.getvalue().splitlines()] == [a|b,a&b,a-b] else \"FAIL\")"}]) },

    { id:"m6_e1", practice:true, title:TT.m6_e1, titleEn:TT_EN.m6_e1, xp:25, starter:STARTER, starterEn:STARTER_EN,

      theory:"<h4>Práctica de módulo</h4><p>Mini agenda de contactos.</p>",
      theoryEn:"<h4>Module practice</h4><p>Contact book.</p>",
      ...fixed({"agenda": "{\"Ana\": {\"tel\": \"111\", \"email\": \"a@x.com\"}, \"Bea\": {\"tel\": \"222\", \"email\": \"b@x.com\"}, \"Carlos\": {\"tel\": \"333\", \"email\": \"c@x.com\"}}"},
        "Crea el diccionario anidado agenda. Lee un nombre con input() sin mensaje. Imprime el teléfono y el correo separados por un espacio o No encontrado si falta. Prueba con Ana y con Zoe.",
        "Create the nested dictionary agenda. Read a name with input() without a prompt. Print the phone and email separated by one space, or No encontrado for a missing name. Try Ana and Zoe.",
        null,
        {},
        [["Ana","111 a@x.com"],["Bea","222 b@x.com"],["Carlos","333 c@x.com"],["Zoe","No encontrado"]].map(([name,result])=>({
          label:name+" → "+result, setup:"_INPUTS="+JSON.stringify([name]),
          py:`_print("OK" if _OUT.getvalue().strip() == ${JSON.stringify(result)} else "FAIL")`
        }))) }
  ];

  // ---- M7: funciones + errores ---------------------------------------------
  const m7 = [
    { id:"m7_l1", title:TT.m7_l1, titleEn:TT_EN.m7_l1, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>def</h4><pre>def saludar():<br>    print(\"¡Hola!\")</pre>",
      theoryEn:"<h4>def</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Define una función <code>saluda()</code> que imprima <code>¡Hola!</code>. Llámala dos veces.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Define and call a function twice.</p>",
      checks:mk([{label:"saluda() · ¡Hola! dos veces",py:'out=_OUT.getvalue();_print("OK" if callable(globals.get("saluda")) and out.splitlines()==["¡Hola!","¡Hola!"] else "FAIL")'}]) },

    { id:"m7_l2", title:TT.m7_l2, titleEn:TT_EN.m7_l2, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>return</h4><pre>def area(b,h):<br>    return b*h/2</pre>",
      theoryEn:"<h4>return</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Define <code>area_triangulo(b, h)</code> que devuelva <code>b*h/2</code>. Imprime los resultados de llamarla con <code>(4,3)</code> y <code>(10,5)</code>, uno por línea.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Function with return value.</p>",
      checks:mk([{label:"(4,3) → 6.0",py:'_print("OK" if any(l.strip()=="6.0" for l in _OUT.getvalue().splitlines()) else "FAIL")'},
                 {label:"(10,5) → 25.0",py:'_print("OK" if any(l.strip()=="25.0" for l in _OUT.getvalue().splitlines()) else "FAIL")'}]) },

    { id:"m7_l3", title:TT.m7_l3, titleEn:TT_EN.m7_l3, xp:20, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>try / except</h4><pre>try:<br>    n = int(input())<br>except ValueError: ...</pre>",
      theoryEn:"<h4>try / except</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Lee un entero pidiendo las veces que haga falta (bucle) hasta que el usuario escriba un número válido o 3 fallos. Si lo consigues imprímelo; si no, <code>Cancelado</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Input validation loop.</p>",
      checks:mk([{label:"Válido '42' → 42",setup:'_INPUTS=["42"]',py:'_print("OK" if "42" in _OUT.getvalue() else "FAIL")'},
                 {label:"3 inválidos → Cancelado",setup:'_INPUTS=["x","y","z"]',py:'_print("OK" if "Cancelado" in _OUT.getvalue() else "FAIL")'}]) },

    { id:"m7_e1", practice:true, title:TT.m7_e1, titleEn:TT_EN.m7_e1, xp:30, starter:STARTER, starterEn:STARTER_EN,

      theory:"<h4>Práctica de módulo</h4><p>Mini cajero automático con PIN y movimientos.</p>",
      theoryEn:"<h4>Module practice</h4><p>Mini ATM.</p>",
      exercise:"<div class=\"ex-title\">🎯 Práctica</div><p>Parte de un saldo de <code>1000</code>. Pide PIN (<code>1234</code>, hasta 3 intentos). Tras 3 fallos: <code>Bloqueado</code>. Si OK: pide <code>D</code> para depositar o <code>R</code> para retirar y luego la cantidad. Muestra el saldo final con 2 decimales. Prueba con 1234, D y 500 en líneas separadas.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Practice</div><p>ATM.</p>",
      checks:mk([{label:"Depositar 500",setup:'_INPUTS=["1234","D","500"]',py:'_print("OK" if "1500.00" in _OUT.getvalue() else "FAIL")'},
                 {label:"Retirar 200", setup:'_INPUTS=["1234","R","200"]',py:'_print("OK" if "800.00" in _OUT.getvalue() else "FAIL")'},
                 {label:"PIN inválido 3 veces",setup:'_INPUTS=["0","0","0"]',py:'_print("OK" if "Bloqueado" in _OUT.getvalue() else "FAIL")'}]) }
  ];

  const catalog = {
    lotr:["El Señor de los Anillos","J. R. R. Tolkien",1954],
    hobbit:["El hobbit","J. R. R. Tolkien",1937],
    dune:["Dune","Frank Herbert",1965]
  };
  // ---- M8: ficheros, módulos, clases ---------------------------------------
  const m8 = [
    { id:"m8_l1", title:TT.m8_l1, titleEn:TT_EN.m8_l1, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Archivos</h4><pre>with open(\"a\",\"w\") as f: f.write(\"x\")</pre>",
      theoryEn:"<h4>Files</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Escribe <code>Sol</code> y <code>Luna</code> en líneas distintas en <code>/tmp/notas.txt</code>. Lee el archivo e imprime las dos líneas sin líneas vacías.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Write and read a small text file.</p>",
      checks:mk([{label:"Imprime 2 líneas",py:'lines=[l for l in _OUT.getvalue().splitlines() if l.strip()];_print("OK" if lines==["Sol","Luna"] else "FAIL")'}]) },

    { id:"m8_l2", title:TT.m8_l2, titleEn:TT_EN.m8_l2, xp:15, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>import</h4><pre>import math, random, datetime</pre>",
      theoryEn:"<h4>import</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Importa <code>math</code> y <code>random</code>. Imprime Pi, la raíz de 144 y un entero aleatorio entre 1 y 6.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Use the standard library.</p>",
      checks:mk([{label:"Muestra Pi, 12, dado",py:'out=_OUT.getvalue();_print("OK" if "3.14" in out and "12" in out else "FAIL")'}]) },

    { id:"m8_l3", title:TT.m8_l3, titleEn:TT_EN.m8_l3, xp:20, starter:STARTER, starterEn:STARTER_EN,
      theory:"<h4>Clases</h4><pre>class Perro:<br>    def __init__(self,n):<br>        self.nombre=n</pre>",
      theoryEn:"<h4>Classes</h4>",
      exercise:"<div class=\"ex-title\">🎯 Ejercicio</div><p>Crea la clase <code>Perro</code> con <code>nombre</code> y <code>edad</code>, y método <code>ladrar()</code> que devuelve <code>\"Guau!\"</code>. Crea la instancia <code>perro</code> con nombre <code>\"Rex\"</code> y edad <code>4</code> y muestra <code>Rex dice Guau!</code>.</p>",
      exerciseEn:"<div class=\"ex-title\">🎯 Exercise</div><p>Define a Dog class.</p>",
      checks:mk([{label:"Mensaje correcto",py:'_print("OK" if isinstance(perro,Perro) and perro.nombre=="Rex" and type(perro.edad) is int and perro.edad==4 and perro.ladrar()=="Guau!" and _OUT.getvalue().strip()=="Rex dice Guau!" else "FAIL")' }]) },

    { id:"m8_e1", practice:true, title:TT.m8_e1, titleEn:TT_EN.m8_e1, xp:40, starter:STARTER, starterEn:STARTER_EN,

      theory:"<h4>Proyecto final</h4><p>Integra todo: clases, dict, input, f-strings.</p>",
      theoryEn:"<h4>Final project</h4><p>Combine everything.</p>",
      task:[
        "Define Libro con titulo, autor y año (entero). En el diccionario libros guarda los tres objetos indicados abajo. Muestra sus claves y datos. Lee por separado la clave, el título, el autor y el año de un cuarto libro. Añádelo, vuelve a listar todos los libros y termina con Total 4. Prueba con 1984, 1984, George Orwell y 1949 en líneas distintas.",
        "Define Libro with titulo, autor and año (integer). Store the three objects below in the libros dictionary. Print their keys and details. Read the key, title, author and year of a fourth book on separate lines. Add it, list all books again and finish with Total 4. Try 1984, 1984, George Orwell and 1949 on separate lines."
      ],
      values:Object.fromEntries(Object.entries(catalog).map(([key,fields])=>[key,fields.map(x=>JSON.stringify(x)).join(", ")])),
      checks:[["1984","1984","George Orwell",1949],["sol","Sol","Ada",2026]].map(book=>({
        label:"Catálogo y total · "+book[0],labelEn:"Catalog and total · "+book[0],
        setup:"_INPUTS="+JSON.stringify(book.map(String)),
        py:`_books = ${JSON.stringify({...catalog,[book[0]]:book.slice(1)})}
_text = _OUT.getvalue()
_ok = len(libros)==4 and all(isinstance(libros[k],Libro) and [libros[k].titulo,libros[k].autor,libros[k].año]==v and k in _text for k,v in _books.items())
_print("OK" if _ok and _text.strip().endswith("Total 4") else "FAIL")`
      })) }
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

  window.LESSONS = FLAT;
  window.MODULES = MODULES;
})();
