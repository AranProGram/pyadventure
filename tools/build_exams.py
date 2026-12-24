"""Build the bilingual question bank. Run with Python 3 from the repository root."""
import contextlib
import io
import json
import tempfile
from pathlib import Path

bank = {}
def lesson(key):
    global questions
    questions = bank[key] = []

def output(code, inputs):
    lines = iter(inputs)
    with tempfile.TemporaryDirectory() as folder, contextlib.redirect_stdout(io.StringIO()) as buf:
        scope = {"input": lambda: next(lines)}
        def file(name, mode="r"):
            assert name == "a.txt"
            return open(Path(folder) / name, mode, encoding="utf-8")
        scope["open"] = file
        try:
            exec(code, scope)
        except (NameError, TypeError, SyntaxError, ValueError, ZeroDivisionError) as err:
            return type(err).__name__
        return buf.getvalue().removesuffix("\n")

def q(es, en, template, values, extras=()):
    models = []
    for value in values:
        parts = str(value).split("~")
        code = template
        for part in parts:
            code = code.replace("@", part, 1)
        assert "@" not in code
        code, *inputs = code.split("§")
        models.append([code, inputs, output(code, inputs)])
    answers = list(dict.fromkeys([m[2] for m in models] + list(extras)))
    assert len(models)==3 and len(answers)>=3, (template,answers)
    for code_and_answer in models:
        code, inputs, answer = code_and_answer
        # Distractors for common mistakes such as quoting a string or
        # forgetting a newline. Keep otherwise plausible sibling results.
        candidates = []
        if template == "print(@)" and extras:
            candidates = [f'"{answer}"', "NameError"]
        if "\n" in answer and len(answer.splitlines()) > 1:
            candidates = [answer.replace("\n", " ")]
        if ".2f" in code and answer.endswith("0"):
            candidates = [str(float(answer))]
        choices = dict.fromkeys(candidates + answers)
        code_and_answer.append([a for a in choices if a!=answer][:2])
    questions.append([es,en,models])

lesson("m0_l1")
q("Las comillas delimitan el texto y no se imprimen.","Quotes delimit text and are not printed.",'print(@)', ['"Sol"',"'42'",'"Hola!"'],['"Sol"','"42"','"Hola!"'])
q("Python ejecuta las instrucciones en orden.","Python runs statements in order.",'print("@")\nprint("@")',["A~B","B~A","A~A"])
q("Sin comillas, Python busca un nombre definido.","Without quotes Python looks for a defined name.",'print(@)',["Luna",'"Luna"',"'luna'"])
lesson("m0_l2")
q("Cada print termina su línea.","Each print ends its line.",'print("A")\n@\nprint("C")',['print("B")','print("C")','print("A")'])
q("Un print vacío deja una línea en blanco.","An empty print leaves a blank line.",'print("Ana")\nprint(@)\nprint("Jazz")',['','12','"12 años"'])
q("Dos llamadas separan los mensajes con un salto de línea.","Two calls separate messages with a newline.",'@',['print("Hola Ana")','print("Hola")\nprint("Ana")','print("HolaAna")'])
lesson("m0_l3")
q("Un nombre desconocido produce NameError. Una instrucción incompleta produce SyntaxError.","Unknown names cause NameError. Incomplete statements cause SyntaxError.",'@',['print(hola)','print("hola"','print("hola")'])
q("TypeError indica una operación incompatible. Los textos se pueden concatenar.","TypeError indicates incompatible operands. Strings can be joined.",'print(@)', ['"2" + 3','"2" + "3"','2 + 3'])
q("La última línea del error identifica su tipo. Revisa nombres, comillas y paréntesis.","The last error line identifies its type. Check names, quotes and parentheses.",'@',['prnt("OK")','print("OK")','print("OK"))'])
lesson("m1_l1")
q("El signo = asigna el valor. Las comillas crean texto literal.","The = sign assigns a value. Quotes create literal text.",'nombre = "Ada"\nprint(@)', ['nombre','"nombre"','Nombre'])
q("print separa con espacios los valores que recibe entre comas.","print separates comma-separated arguments with spaces.",'n = "Eva"\ne = 19\nh = 1.7\nprint(@)', ['n, e, h','e, n, h','n, h, e'])
q("La última asignación sustituye el valor anterior.","The last assignment replaces the previous value.",'edad = 20\nx = edad\nedad = 21\nprint(@)', ['edad','x','"edad"'])
lesson("m1_l2")
q("Las comillas crean str. Un número con punto decimal es float.","Quotes create str. A decimal point makes a number a float.",'print(type(@))',[7,'7.0','"7"'])
q("True y False son booleanos solo si van sin comillas.","True and False are booleans only when unquoted.",'dato = @\nprint(type(dato))',['True','"False"',0])
q("type muestra la clase del valor almacenado.","type displays the stored value’s class.",'a = 3.5\nb = False\nc = "3"\nprint(type(@), type(@))',['a~b','b~c','c~a'])
lesson("m1_l3")
q("El prefijo f activa la sustitución entre llaves.","The f prefix enables interpolation inside braces.",'n = "Ada"\nprint(@)', ['f"Hi {n}"','"Hi {n}"','f"Hi n"'])
q("Python evalúa la expresión entre llaves antes de imprimir.","Python evaluates the expression in braces before printing.",'edad = 20\nprint(f"{@}")',['edad+5','edad-5','edad'])
q("Solo se evalúa lo que queda dentro de las llaves.","Only content inside braces is evaluated.",'x = 4\nprint(f"@")',['{x} + 1','{x + 1}','x + 1'])
lesson("m1_e1")
q("Cada campo debe usar la variable correspondiente.","Each field must use the matching variable.",'nombre = "Eva"\nciudad = "Roma"\nprint(f"ID: {@}")',['nombre','ciudad',"'ID'"])
q("Una f-string admite números sin convertirlos a texto manualmente.","An f-string accepts numbers without manual conversion.",'edad = 31\nprint(@)', ['f"Edad: {edad}"','"Edad: " + edad','"Edad: {edad}"'])
q("Los espacios y símbolos de una plantilla se conservan.","Template spacing and symbols are preserved.",'oficio = "DJ"\nprint(f"@")',['║ {oficio} ║','║{oficio}║','║ {oficio}'])
lesson("m2_l1")
q("La multiplicación se aplica antes de sumar o restar, salvo paréntesis.","Multiplication comes before addition or subtraction unless grouped.",'print(@)',['8-2*3','(8-2)*3','8+2*3'])
q("/ divide, // redondea hacia abajo y % da el resto.","/ divides, // rounds down and % gives the remainder.",'print(17 @ 5)', ['/','//','%'])
q("** eleva a una potencia. * multiplica.","** raises to a power. * multiplies.",'print(@)', ['3**2','2**3','3*2'])
lesson("m2_l2")
q(">= incluye la igualdad. > la excluye.",">= includes equality. > excludes it.",'x = 18\nprint(x @ 18, x @ 18)', ['>=~>','<~==','==~>='])
q("and exige dos valores verdaderos. or exige al menos uno.","and requires both values to be true. or requires at least one.",'a = @\nb = @\nprint(a and b, a or b)', ['True~False','False~False','True~True'])
q("Comprueba las dos condiciones antes de elegir una rama.","Check both conditions before choosing a branch.",'edad = @\ncarnet = @\nif edad >= 18 and carnet:\n    print("OK")\nelse:\n    print("X")',['18~True','17~True','21~False'],['True'])
lesson("m2_l3")
q("input devuelve texto. int convierte cifras a entero.","input returns text. int converts digits to an integer.",'x = input()\nprint(@)§12',['x+x','int(x)+2','x+2'])
q("Convierte el año antes de restarlo.","Convert the year before subtraction.",'n = int(input())\nprint(2026-n)§@',[2000,1999,2012])
q("El tipo depende de la conversión aplicada a la entrada.","The type depends on the input conversion.",'print(type(@))§8',['input()','float(input())','int(input())'])
lesson("m2_e1")
q("De Fahrenheit a Celsius, resta 32 antes de multiplicar por 5/9.","For Fahrenheit to Celsius, subtract 32 before multiplying by 5/9.",'f = float(input())\nprint((f-32)*5/9)§@',[32,68,212])
q("Para convertir de Celsius a Fahrenheit se suma 32 al final.","For Celsius to Fahrenheit add 32 last.",'c = float(input())\nprint(c*9/5+32)§@',[0,10,25])
q("La unidad elige la fórmula y .2f muestra dos decimales.","The unit selects the formula and .2f shows two decimals.",'u = input()\nx = float(input())\nif u == "F":\n    x = (x-32)*5/9\nelse:\n    x = x*9/5+32\nprint(f"{x:.2f}")§@§@',['F~50','C~12.5','F~33'])
lesson("m3_l1")
q("Solo se ejecuta la primera rama verdadera.","Only the first true branch runs.",'n = @\nif n >= 9:\n    print("A")\nelif n >= 7:\n    print("B")\nelse:\n    print("C")',[9,7,6])
q("else se ejecuta si las condiciones anteriores son falsas.","else runs if earlier conditions are false.",'x = @\nif x < 0:\n    print("-")\nelif x == 0:\n    print("0")\nelse:\n    print("+")',[-1,0,1])
q("Dos if independientes pueden ejecutarse ambos.","Two separate if statements can both run.",'n = @\nif n >= 5:\n    print("A")\nif n >= 7:\n    print("B")\nelse:\n    print("C")',[5,8,4])
lesson("m3_l2")
q("range empieza en cero por defecto y excluye el límite final.","range starts at zero by default and excludes the stop value.",'for i in range(@):\n    print(i)',['3','1, 3','1, 4'])
q("El tercer argumento es el paso.","The third argument is the step.",'for i in range(3, 10, @):\n    print(i)',[3,2,4])
q("El resto cero identifica un múltiplo.","A zero remainder identifies a multiple.",'for i in range(1, 7):\n    if i % @ == 0:\n        print(i)',[2,3,4])
lesson("m3_l3")
q("while comprueba la condición antes de cada vuelta.","while tests the condition before each iteration.",'n = 1\nwhile n @:\n    print(n)\n    n += 1',['< 3','<= 3','< 2'])
q("El incremento determina el siguiente valor.","The increment determines the next value.",'n = 0\nwhile n < 5:\n    n += @\nprint(n)',[1,2,4])
q("Sigue el valor del contador después de cada resta.","Track the counter after every subtraction.",'n = @\nwhile n > 0:\n    print(n)\n    n -= 2',[3,4,5])
lesson("m3_e1")
q("El IMC divide el peso entre el cuadrado de la altura.","BMI divides weight by height squared.",'kg = @\nh = 2\nprint(kg / h**2)',[72,80,100])
q("Comprueba los límites en orden. < excluye la igualdad.","Check thresholds in order. < excludes equality.",'x = @\nif x < 18.5:\n    print("A")\nelif x < 25:\n    print("B")\nelif x < 30:\n    print("C")\nelse:\n    print("D")',[18.5,25,30])
q(".2f redondea y conserva dos decimales.",".2f rounds and keeps two decimal places.",'kg = float(input())\nh = float(input())\nprint(f"{kg/h**2:.2f}")§@§@',['72~1.8','60~1.6','70~1.75'])
lesson("m4_l1")
q("strip elimina espacios exteriores. Los interiores se conservan.","strip removes outer spaces and preserves inner ones.",'s = " Hi Py "\nprint("[" + s.@ + "]")',['strip()','upper()','lower()'])
q("upper y lower devuelven un texto nuevo.","upper and lower return new strings.",'s = "Py"\nx = s.upper()\nprint(@)',['x','s','s.lower()'])
q("replace distingue mayúsculas y sustituye las coincidencias.","replace is case-sensitive and replaces matching text.",'print("Ana".replace("@", "x"))',['A','a','n'])
lesson("m4_l2")
q("El corte incluye el inicio y excluye el final.","A slice includes its start and excludes its end.",'print("Python"[@])',['0:3','1:4','3:'])
q("split sin argumentos agrupa los espacios consecutivos.","split without arguments groups consecutive whitespace.",'s = "a  b-c"\nprint(len(s.split(@)))',['','" "','","'])
q("join intercala el separador entre los elementos seleccionados.","join puts the separator between selected elements.",'w = "A B C D".split()\nprint("_".join(w[@]))',[':3','1:','1:3'])
lesson("m4_e1")
q("len cuenta todos los caracteres, incluidos los dígitos.","len counts every character, including digits.",'s = "@"\nprint(len(s), len(s) < 8)',['Python7','Python77','Python777'])
q("any detecta si al menos un carácter cumple la condición.","any tests whether at least one character matches.",'s = "@"\nprint(any(c.isupper() for c in s), any(c.isdigit() for c in s))',['abcd1234','Abcdefgh','Test1234'])
q("Cada regla fallida añade un aviso independiente.","Each failed rule adds a separate warning.",'s = input()\nif len(s) < 8:\n    print("8")\nif not any(c.isupper() for c in s):\n    print("A")\nif not any(c.isdigit() for c in s):\n    print("0")§@',['abc','abc12345','ABCDEFGH'])
lesson("m5_l1")
q("len cuenta elementos y sum suma sus valores.","len counts items and sum adds their values.",'a = [3, 1, @]\nprint(len(a), sum(a))',[4,5,9])
q("min y max devuelven los valores extremos.","min and max return the extreme values.",'a = [2, 6, @]\nprint(min(a), max(a))',[1,4,8])
q("append añade un elemento al final, incluso si se repite.","append adds one item at the end, even if repeated.",'a = [2, 1]\na.append(@)\nprint(a)',[2,0,3])
lesson("m5_l2")
q("enumerate empieza en cero si omites el inicio.","enumerate starts at zero if no start is given.",'for i, x in enumerate(["a","b"]@):\n    print(i, x)',['',', 1',', 2'])
q("El primer valor es el contador y el segundo es el elemento.","The first value is the counter and the second is the item.",'for i, x in enumerate([4, 6], 1):\n    print(@)',['i','x','i+x'])
q("El contador cambia sin modificar los elementos.","The counter changes without modifying the items.",'for i, x in enumerate("ABC", @):\n    if i == 2:\n        print(f"{i}. {x}")',[0,1,2])
lesson("m5_l3")
q("El desempaquetado sigue el orden de la tupla.","Unpacking follows tuple order.",'a, b, c = ("Eva", 20, "Roma")\nprint(@)',['a','b','c'])
q("La cantidad de variables debe coincidir con la de elementos.","The number of variables must match the number of items.",'a, b = @\nprint(a, b)',['(1, 2)','(2, 1)','(1, 2, 3)'])
q("Una f-string usa los valores ya desempaquetados.","An f-string uses the unpacked values.",'n, e, c = ("Ana", 30, "Lima")\nprint(f"@")',['{n} ({e}) - {c}','{c} ({e}) - {n}','{n} ({c}) - {e}'])
lesson("m5_e1")
q("Los índices de las tareas empiezan en cero.","Task indices start at zero.",'a = ["C","A","B"]\ndel a[@]\nprint(a)',[0,1,2])
q("sort ordena la lista después de los cambios.","sort orders the list after changes.",'a = ["C","A"]\na.append("@")\na.sort()\nprint(a)',['B','Z','A'])
q("Al borrar una tarea se desplazan las siguientes. enumerate vuelve a numerar.","Deleting an item shifts later tasks. enumerate numbers them again.",'a = ["Z","B","A"]\na.pop(@)\na.sort()\nfor i,t in enumerate(a,1):\n    print(i,t)',[0,1,2])
lesson("m6_l1")
q("Asignar a una clave existente sustituye su valor.","Assigning to an existing key replaces its value.",'d = {"a":1, "b":2}\nd["@"] = 3\nprint(len(d), d["a"], d["b"])',['a','b','c'])
q("items entrega pares de clave y valor en orden de inserción.","items yields key-value pairs in insertion order.",'d = {"b":2, "a":1}\nfor k,v in d.items():\n    print(@)',['k','v','k,v'])
q("La pertenencia en un diccionario comprueba las claves.","Dictionary membership checks keys.",'d = {"a":"b"}\nprint("@" in d, "@" in d)',['a~b','b~a','c~b'])
lesson("m6_l2")
q("La unión incluye todos los valores sin repetir.","Union includes every distinct value.",'a = {1,2,2}\nb = {@}\nprint(sorted(a | b))',['2,3','1,2','3,4'])
q("La intersección conserva los elementos comunes.","Intersection keeps common elements.",'print(sorted({1,2,3} & {@}))',['2,3','3,4','4,5'])
q("La diferencia conserva los elementos del primero ausentes en el segundo.","Difference keeps items in the first set but absent from the second.",'a = {1,2}\nb = {2,3}\nprint(sorted(@))',['a-b','b-a','a-a'])
lesson("m6_e1")
q("La primera clave elige el contacto y la segunda su dato.","The first key selects a contact and the second selects a field.",'d = {"Ana":{"tel":12,"email":"abc"}, "Eva":{"tel":34}}\nprint(d["@"]["@"])',['Ana~tel','Eva~tel','Ana~email'])
q("La búsqueda distingue mayúsculas. else cubre nombres ausentes.","Lookup is case-sensitive. else handles missing names.",'d = {"Ana":12,"Eva":34}\nn = input()\nif n in d:\n    print(d[n])\nelse:\n    print("-")§@',['Ana','Eva','ana'])
q("Modificar un campo mantiene los demás contactos.","Changing one field preserves the other contacts.",'d = {"A":{"tel":1},"B":{"tel":2}}\nd["@"] = {"tel":3}\nprint(len(d), d["A"]["tel"])',['A','B','C'])
lesson("m7_l1")
q("Definir una función no ejecuta su cuerpo. Cada llamada lo ejecuta una vez.","Defining a function does not run its body. Each call runs it once.",'def hi():\n    print("Hi")\n@\nprint("!")',['hi()','hi()\nhi()','hi'])
q("La sangría delimita el cuerpo de la función.","Indentation defines the function body.",'def f():\n    print("A")\n@print("B")\nf()\nf()',['    ','','    print("C")\n'])
q("Las llamadas se ejecutan en el orden escrito.","Calls run in the order written.",'def a():\n    print("A")\ndef b():\n    print("B")\n@()\n@()',['a~b','b~a','a~a'])
lesson("m7_l2")
q("Cada argumento se asigna a un parámetro por posición.","Positional arguments bind in order.",'def f(a,b):\n    return a-b\nprint(f(@))',['5,2','2,5','2,2'])
q("return entrega el resultado al código que llamó a la función.","return gives the result to the caller.",'def area(b,h):\n    return b*h/2\nprint(area(@))',['4,3','10,5','3,8'])
q("La función termina en return. Se puede reutilizar el resultado.","The function ends at return. Its result can be reused.",'def f(n):\n    return n+1\n    print(0)\nx = f(3)\nprint(@)',['x','f(x)','f(x)+x'])
lesson("m7_l3")
q("int lanza ValueError si no puede interpretar un entero.","int raises ValueError when it cannot parse an integer.",'try:\n    print(int(input()))\nexcept ValueError:\n    print("X")§@',['07','2.5','-1'])
q("break termina el bucle en el primer intento válido.","break ends the loop at the first valid attempt.",'for s in @:\n    try:\n        print(int(s))\n        break\n    except ValueError:\n        print("X")',['["a","2"]','["1","2"]','["a","b"]'])
q("Solo entran en except las conversiones fallidas.","Only failed conversions enter except.",'fallos = 0\nfor s in "@":\n    try:\n        int(s)\n    except ValueError:\n        fallos += 1\nprint(fallos)',['a12','ab3','xyz'])
lesson("m7_e1")
q("El primer PIN correcto detiene la búsqueda. Solo se permiten tres intentos.","The first matching PIN ends the search. Only three tries are allowed.",'ok = False\nfor i in range(3):\n    if input() == "1234":\n        ok = True\n        break\nprint(ok, i+1)§@',['1234','0§1234','0§1§2'])
q("Un depósito suma y una retirada resta.","A deposit adds and a withdrawal subtracts.",'saldo = 100\nop = input()\nx = float(input())\nif op == "D":\n    saldo += x\nelse:\n    saldo -= x\nprint(f"{saldo:.2f}")§@',['D§20','R§20','R§1.5'])
q("El saldo devuelto pasa al siguiente movimiento.","The returned balance carries over to the next transaction.",'def mover(s,x):\n    return s+x\ns = mover(100, @)\nprint(f"{mover(s, @):.2f}")',['5~-5','20~-5','-5~-5'])
lesson("m8_l1")
q("El modo w sobrescribe, a añade y r permite leer.","Mode w overwrites, a appends and r reads.",'with open("a.txt","w") as f:\n    f.write("A")\nwith open("a.txt","@") as f:\n    f.write("@")\nwith open("a.txt","r") as f:\n    print(f.read())',['a~B','w~B','a~A'])
q("readline avanza una línea. strip elimina el salto final.","readline advances one line. strip removes the trailing newline.",'with open("a.txt","w") as f:\n    f.write("A\\nB\\n")\nwith open("a.txt") as f:\n    print(@)',['f.readline().strip()','f.read().strip()','len(f.readlines())'])
q("El salto de línea separa registros. with cierra el archivo.","A newline separates records. with closes the file.",'with open("a.txt","w") as f:\n    f.write("@")\nwith open("a.txt") as f:\n    print(len(f.readlines()))\nprint(f.closed)',['A\\nB','AB','A\\nB\\nC'])
lesson("m8_l2")
q("math.sqrt calcula la raíz cuadrada y devuelve un float.","math.sqrt returns the square root as a float.",'import math\nprint(math.sqrt(@))',[144,25,81])
q("math.pi es aproximadamente 3.14159. El formato controla la precisión.","math.pi is about 3.14159. Formatting sets precision.",'import math\nprint(f"{math.pi:.@f}")',[0,2,4])
q("randint incluye ambos extremos. Aquí el intervalo tiene un solo valor.","randint includes both endpoints. Here the interval has just one value.",'import random\nn = @\nprint(random.randint(n,n))',[1,6,3])
lesson("m8_l3")
q("__init__ guarda los atributos de cada instancia mediante self.","__init__ stores instance attributes through self.",'class Perro:\n    def __init__(self,n,e):\n        self.nombre = n\n        self.edad = e\np = Perro("Rex",4)\nprint(@)',['p.nombre','p.edad','p.edad+1'])
q("Un método recibe la instancia desde la que se llama.","A method receives the instance it is called on.",'class Perro:\n    def ladrar(self):\n        return "@"\np = Perro()\nprint(f"Rex: {p.ladrar()}")',['Guau','Woof','Wau'])
q("Dos objetos conservan atributos independientes.","Two objects have independent attributes.",'class Caja:\n    def __init__(self,n):\n        self.n = n\na = Caja(2)\nb = Caja(5)\na.n += 1\nprint(@)',['a.n','b.n','a.n+b.n'])
lesson("m8_e1")
q("La clave del catálogo selecciona el libro y el punto accede a sus atributos.","The catalog key selects the book and dot notation accesses its fields.",'class Libro:\n    def __init__(self,t,a):\n        self.titulo = t\n        self.autor = a\nd = {1:Libro("Sol","Ada"),2:Libro("Mar","Leo")}\nprint(d[@].@)',['1~titulo','1~autor','2~titulo'])
q("Una clave nueva aumenta el total. Reutilizar una clave sustituye el libro.","New keys increase the count. Reusing a key replaces a book.",'d = {"A":"Sol","B":"Mar"}\nk = input()\nd[k] = input()\nprint(len(d),d["A"],d["B"])§@§Rio',['A','B','C'])
q("items recorre el catálogo en orden de inserción y la f-string da formato.","items visits the catalog in insertion order. The f-string formats it.",'d = {"A":2020,"B":2022}\nd["@"] = 2025\nfor k,y in d.items():\n    print(f"{k}-{y}")',['A','B','C'])

assert len(bank)==33 and all(len(rows)==3 for rows in bank.values())
Path("assets/exam-bank.js").write_text("// Generated by tools/build_exams.py\nwindow.EXAM_BANK = " +
    json.dumps(bank, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
