// The two languages share the same Python concepts, tasks and grading cases.
window.PVTasks = {};
((tasks)=>{
  function add(id, es, en, question, english, options, write, instruction, target, required, tests){
    tasks[id] = {hint:[es,en], theory:[question,english], options, write:[write,instruction], target,required,tests};
  }
  const names = ["Sol","Luna","Mar"];
  const numbers = [3,5,7];
  add("m0_l1",
    "El mensaje es texto. Ponlo entre comillas dentro de los paréntesis. Revisa ambos signos de exclamación y el espacio tras la coma.",
    "Put the message in quotes inside the parentheses. Check the punctuation and space after the comma.",
    "¿Qué función muestra un mensaje en pantalla?", "Which function displays a message?", ["print","input","type"],
    "Muestra la palabra @ con una llamada a print.", "Display the word @ with one print call.", names,"print",x=>x);
  add("m0_l2",
    "Piensa en tres líneas de salida. Usa una llamada por dato y comprueba que no dejas ninguna línea vacía.",
    "Plan three output lines. Use one call per item and check for blank lines.",
    "¿Qué añade print por defecto al final?", "What does print append by default?", ["\\n","\\t",","],
    "Imprime @ y después Python en dos líneas con dos llamadas.", "Print @ and then Python on two lines using two calls.", names,"print print",x=>x+"\nPython");
  add("m0_l3",
    "Lee primero la última línea del error. Si ves un nombre desconocido, comprueba las comillas del mensaje. Si falla la sintaxis, empareja los paréntesis.",
    "Read the last error line first. For an unknown name, check the quotes. For syntax errors, match the parentheses.",
    "¿Qué error señala un nombre sin definir?", "Which error indicates an undefined name?", ["NameError","SyntaxError","TypeError"],
    "Corrige prnt(@) para que muestre la palabra @.", "Fix prnt(@) to display the word @.", names,"print",x=>x);
  add("m1_l1",
    "Asigna cada dato a un nombre sin espacios. Solo el texto necesita comillas. Pasa los tres nombres a una misma llamada, separados por comas.",
    "Assign each value to a name without spaces. Only text needs quotes. Pass all three names to one call, separated by commas.",
    "¿Qué operador asigna un valor a una variable?", "Which operator assigns a value?", ["=","==","!="],
    "Guarda el texto «@» en la variable nombre y muestra su valor seguido de 20 en una línea.", "Store the string “@” in nombre and display its value followed by 20 on one line.",names,"Assign print",x=>x+" 20");
  add("m1_l2",
    "Compara un número escrito con y sin comillas. Para el booleano usa la inicial mayúscula. Muestra el tipo de cada variable, no su valor.",
    "Compare a number with and without quotes. Capitalize the boolean. Display each variable’s type instead of its value.",
    "¿Qué tipo representa valores lógicos?", "Which type represents truth values?", ["bool","str","float"],
    "Muestra el resultado de type aplicado a @.", "Print the result of type applied to @.",['"3"','3.5','True'],"type print",x=>"<class '"+({'"3"':'str','3.5':'float',True:'bool'})[x]+"'>");
  add("m1_l3",
    "La f va antes de abrir las comillas. Dentro de las llaves puedes escribir el nombre o calcular la edad futura sin modificar la actual.",
    "Place f before the opening quote. Inside braces use the name or compute the future age without changing the current one.",
    "¿Qué delimita una expresión en una f-string?", "What encloses an expression in an f-string?", ["{ }","[ ]","< >"],
    "Guarda @ en n. Usa una f-string para mostrar el doble con el prefijo X=.", "Store @ in n. Use an f-string to display double its value prefixed with X=.",numbers,"FormattedValue print",x=>"X="+2*x);
  add("m1_e1",
    "Dibuja primero los dos bordes. Intercala cuatro líneas con etiquetas y variables. Cuenta los espacios de cada campo y comprueba que hay seis líneas.",
    "Start with the borders. Insert four labeled lines with variables. Count the spaces in each field and verify six lines.",
    "¿Qué prefijo permite insertar variables entre llaves?", "Which prefix interpolates variables inside braces?", ["f","r","b"],
    "Guarda el texto «@» en nombre y usa una f-string para imprimir la tarjeta ID | @ | 12.", "Store the string “@” in nombre and print the card ID | @ | 12 with an f-string.",names,"Assign FormattedValue",x=>"ID | "+x+" | 12");
  add("m2_l1",
    "Distingue el cociente real, el entero y lo que sobra. Comprueba que el cociente entero multiplicado por el divisor más el resto recupera 17. Para elevar usa dos asteriscos.",
    "Separate true quotient, floor quotient and remainder. Check that the floor quotient times the divisor plus the remainder gives 17. Use two stars for powers.",
    "¿Qué operador obtiene el resto?", "Which operator returns the remainder?", ["%","//","**"],
    "Imprime el cociente entero y el resto de dividir @ entre 4, separados por un espacio.", "Print the floor quotient and remainder of @ divided by 4, separated by a space.",[13,22,31],"FloorDiv Mod",x=>Math.floor(x/4)+" "+x%4);
  add("m2_l2",
    "Prueba el límite de 18 años. La edad suficiente y el permiso deben cumplirse a la vez. Compara también qué ocurre sin carnet.",
    "Test the boundary at 18. Both the age requirement and the license must hold. Try the case without a license.",
    "¿Qué operador exige que ambas condiciones sean verdaderas?", "Which operator requires both conditions to be true?", ["and","or","not"],
    "Guarda @ en n y muestra si es mayor que 2 y menor que 6 usando and.", "Store @ in n and print whether it is above 2 and below 6 using and.",[2,4,6],"And Compare",x=>x>2&&x<6?"True":"False");
  add("m2_l3",
    "Escribe un año en la entrada del editor. input devuelve texto. Convierte el dato antes de restarlo de 2026 y revisa el punto final del mensaje.",
    "Enter a year in the input panel. input returns text. Convert it before subtracting from 2026 and check the final period.",
    "¿Qué tipo devuelve input aunque escribas cifras?", "What type does input return even for digits?", ["str","int","float"],
    "Lee un entero y muestra su valor aumentado en @.", "Read an integer and print its value plus @.",numbers,"input int",x=>[[["8"],8+x],[["-2"],x-2]]);
  add("m2_e1",
    "Pon la unidad y el valor en líneas distintas. Si recibes Fahrenheit, resta 32 antes de escalar. En sentido contrario suma 32 al final. Usa .2f.",
    "Enter the unit and value on separate lines. From Fahrenheit subtract 32 before scaling. In reverse add 32 last. Use .2f.",
    "¿Qué formato muestra dos decimales fijos?", "Which format shows two fixed decimals?", [".2f",".2g","02d"],
    "Lee una temperatura Celsius, añade @ grados y convierte el resultado a Fahrenheit con dos decimales.", "Read Celsius, add @ degrees and convert to Fahrenheit with two decimals.",numbers,"input",x=>[0,12.5].map(n=>[[String(n)],((n+x)*1.8+32).toFixed(2)]));
  add("m3_l1",
    "Ordena los umbrales de mayor a menor. Usa una sola cadena de decisiones y prueba 5, 7 y 9 para detectar límites mal incluidos.",
    "Order thresholds from highest to lowest. Use a single chain of decisions and test 5, 7 and 9 for boundary errors.",
    "¿Qué palabra introduce una condición alternativa?", "Which keyword introduces an alternative condition?", ["elif","else","while"],
    "Lee un entero. Usa if para mostrar A si es al menos @ y B en otro caso.", "Read an integer. Use if to print A for at least @ and B otherwise.",numbers,"input If",x=>[[[String(x)],"A"],[[String(x-1)],"B"]]);
  add("m3_l2",
    "Piensa en el primer múltiplo y la distancia al siguiente. El límite superior de range queda fuera. Verifica que el último valor sea 18.",
    "Find the first multiple and the distance to the next. The stop value of range is excluded. Check that the last value is 18.",
    "¿Qué argumento de range(inicio, fin, paso) determina el salto?", "Which argument of range(start, stop, step) sets the increment?", ["3","1","2"],
    "Con for y range imprime los tres primeros múltiplos positivos de @, uno por línea.", "Use for and range to print the first three positive multiples of @, one per line.",numbers,"For range",x=>[x,2*x,3*x].join("\n"));
  add("m3_l3",
    "Inicializa el contador antes del bucle. Dentro, imprime y luego incrementa. Si nunca cambia, la condición seguirá siendo verdadera.",
    "Initialize the counter before the loop. Print then increment inside it. If the counter never changes, the condition stays true.",
    "¿Qué bucle comprueba una condición antes de cada vuelta?", "Which loop tests a condition before each iteration?", ["while","if","def"],
    "Usa while para contar desde @ hasta 1 en orden descendente. Un número por línea.", "Use while to count down from @ to 1, one number per line.",numbers,"While",x=>Array.from({length:x},(_,i)=>x-i).join("\n"));
  add("m3_e1",
    "Lee peso y altura como decimales separados. Divide por la altura al cuadrado. Clasifica el valor sin redondear y limita los decimales solo al imprimir.",
    "Read weight and height as separate decimals. Divide by height squared. Classify before rounding and format only when printing.",
    "¿Qué operador eleva la altura al cuadrado con un exponente 2?", "Which operator raises height to the power of 2?", ["**","^","//"],
    "Lee el peso en kg. Con altura fija de @ m, imprime el IMC con dos decimales.", "Read weight in kg. For height @ m, print BMI to two decimals.",[1.6,1.8,2],"input",x=>[63,77].map(n=>[[String(n)],(n/(x*x)).toFixed(2)]));
  add("m4_l1",
    "Los métodos de texto devuelven un resultado nuevo. Guarda la versión sin espacios y parte de ella en cada transformación para no acumular cambios.",
    "String methods return new text. Save the trimmed version and start each transformation from it to avoid accumulating changes.",
    "¿Qué método elimina espacios de los extremos?", "Which method removes outer whitespace?", ["strip","split","upper"],
    "Lee texto, elimina los espacios exteriores y cambia la letra @ por X usando replace.", "Read text, trim outer spaces and replace @ with X using replace.",["a","b","c"],"strip replace input",x=>[" abc "," cab "].map(s=>[[s],s.trim().replaceAll(x,"X")]));
  add("m4_l2",
    "Separa la frase en palabras antes de contar. Corta la lista hasta el índice 3 sin incluirlo. El separador es quien llama a join.",
    "Split into words before counting. Slice up to but excluding index 3. Call join on the separator.",
    "¿Qué método une textos con un separador?", "Which method combines strings with a separator?", ["join","split","strip"],
    "Lee una frase y une sus dos primeras palabras con @ mediante split y join.", "Read a sentence and join its first two words with @ using split and join.",["-","_","+"],"input split join",x=>[[["A B C"],"A"+x+"B"],[["D E F"],"D"+x+"E"]]);
  add("m4_e1",
    "Usa contraseñas ficticias. Comprueba por separado longitud, mayúsculas y dígitos. Recorre los caracteres y reserva el mensaje de éxito para cuando no falte nada.",
    "Use made-up passwords. Check length, uppercase letters and digits separately. Scan characters and report success only if no rule failed.",
    "¿Qué método reconoce un dígito?", "Which method recognizes a digit?", ["isdigit","isupper","isspace"],
    "Lee texto y muestra True si tiene al menos @ caracteres y algún dígito. Si no, muestra False.", "Read text and print True if it has at least @ characters and a digit. Otherwise print False.",numbers,"len input",x=>[[["a".repeat(x-1)+"1"],"True"],[["abcdefff"],"False"],[["1"],"False"]]);
  add("m5_l1",
    "Calcula las cuatro estadísticas sobre la lista original. Después añade el 7. append modifica la lista, así que imprime la lista y no el retorno del método.",
    "Calculate all four statistics on the original list. Then append 7. Print the list itself because append modifies it in place.",
    "¿Qué método añade un elemento al final?", "Which method adds one item at the end?", ["append","sort","pop"],
    "Añade @ a [2, 4] con append e imprime la suma.", "Append @ to [2, 4] and print the sum.",numbers,"append sum",x=>6+x);
  add("m5_l2",
    "Recoge los dos valores de enumerate en cada vuelta. El segundo argumento ajusta la numeración sin cambiar los datos. Revisa el punto tras el número.",
    "Unpack both values from enumerate. The second argument sets the numbering without changing data. Check the period after each number.",
    "¿Qué función da el índice y el elemento en cada vuelta?", "Which function yields both index and item?", ["enumerate","len","sum"],
    "Recorre ['A','B'] con enumerate empezando en @. Imprime índice y letra separados por espacio en cada línea.", "Use enumerate on ['A','B'] starting at @. Print index and letter separated by a space on each line.",numbers,"enumerate For",x=>x+" A\n"+(x+1)+" B");
  add("m5_l3",
    "Pon a la izquierda tantos nombres como valores tenga la tupla. Respeta el orden antes de componer la línea con paréntesis y guion.",
    "Use as many names on the left as values in the tuple. Match their order before formatting parentheses and the dash.",
    "¿Qué colección ordenada es inmutable?", "Which ordered collection is immutable?", ["tuple","list","dict"],
    "Desempaqueta ('@', 8) en nombre y edad y muestra el número seguido del nombre con un espacio.", "Unpack ('@', 8) into nombre and edad. Print the number followed by the name with a space.",names,"Tuple Assign",x=>"8 "+x);
  add("m5_e1",
    "Separa la numeración visible de los índices internos. La segunda tarea tiene índice 1. Bórrala antes de ordenar y vuelve a enumerar desde 1.",
    "Distinguish displayed numbering from list indices. The second task has index 1. Delete it before sorting and enumerate again from 1.",
    "¿Qué método ordena una lista sin crear otra?", "Which method sorts a list in place?", ["sort","append","index"],
    "Crea ['Z','@','A'], elimina el primer elemento, usa sort e imprime la lista.", "Create ['Z','@','A'], remove the first item, use sort and print the list.",names,"List sort",x=>"['A', '"+x+"']");
  add("m6_l1",
    "Elige claves distintas para no sobrescribir valores. Añade el cuarto par antes del bucle. Con items puedes recoger la clave y su valor juntos.",
    "Choose distinct keys to avoid replacing values. Add the fourth pair before the loop. Use items to get each key and value together.",
    "¿Qué método devuelve pares de clave y valor?", "Which method yields key-value pairs?", ["items","keys","values"],
    "Crea un diccionario con A igual a @ y B igual a 1. Usa items para imprimir clave y valor con un espacio por línea, en ese orden.", "Create a dictionary with A set to @ and B to 1. Use items to print key and value separated by a space per line in that order.",numbers,"Dict items",x=>"A "+x+"\nB 1");
  add("m6_l2",
    "Distingue los elementos de ambos conjuntos, los comunes y los exclusivos del primero. El orden de los conjuntos no importa, pero el de la resta sí.",
    "Identify all items, shared items and those only in the first set. Sets are unordered but subtraction is directional.",
    "¿Qué operador calcula la intersección?", "Which operator finds the intersection?", ["&","|","-"],
    "Usa & para hallar la intersección de {1, @} y {@, 9}. Imprime el conjunto.", "Use & to find the intersection of {1, @} and {@, 9}. Print the set.",numbers,"BitAnd",x=>"{"+x+"}");
  add("m6_e1",
    "La primera clave es el nombre y la segunda es el campo. Comprueba que el contacto existe antes de leer sus datos. Prueba también con Zoe.",
    "The first key is the name and the second is the field. Check membership before accessing details. Test with Zoe too.",
    "¿Qué operador comprueba si existe una clave?", "Which operator checks for a key?", ["in","is","and"],
    "Guarda el teléfono 12 de @ en un diccionario anidado. Lee un nombre e imprime el teléfono o X si falta.", "Store phone 12 for @ in a nested dictionary. Read a name and print the phone or X if absent.",names,"Dict Dict input",x=>[[[x],"12"],[["Zoe"],"X"]]);
  add("m7_l1",
    "Define el saludo una sola vez. La impresión va sangrada y las dos llamadas van al margen izquierdo para evitar que la función se llame a sí misma.",
    "Define the greeting once. Indent its print and put both calls at the left margin to avoid recursion.",
    "¿Qué palabra inicia una definición de función?", "Which keyword begins a function definition?", ["def","return","class"],
    "Define una función que imprima @. Llámala dos veces.", "Define a function that prints @. Call it twice.",names,"FunctionDef Call Call Call",x=>x+"\n"+x);
  add("m7_l2",
    "Distingue devolver un resultado y mostrarlo. Calcula la mitad del producto dentro de la función. Imprime desde fuera el valor de cada llamada.",
    "Separate returning from displaying. Compute half the product inside the function. Print the returned values outside.",
    "¿Qué palabra entrega el resultado al código que llamó a la función?", "Which keyword sends a value back to the caller?", ["return","break","pass"],
    "Escribe una función que devuelva su argumento multiplicado por @. Lee un entero e imprime el resultado de llamarla.", "Write a function returning its argument times @. Read an integer and print the function result.",numbers,"FunctionDef Return input",x=>[[["2"],2*x],[["9"],9*x]]);
  add("m7_l3",
    "Limita el bucle a tres intentos. Protege la conversión y captura ValueError. Sal con break en caso de éxito. El else del bucle sirve si agotas los intentos.",
    "Limit the loop to three attempts. Catch ValueError around conversion. Break on success. A loop else handles exhausted attempts.",
    "¿Qué excepción produce int al recibir texto no numérico?", "Which exception does int raise for nonnumeric text?", ["ValueError","KeyError","NameError"],
    "Lee un entero e imprime su valor. Si la conversión falla, captura ValueError e imprime @.", "Read and print an integer. If conversion fails, catch ValueError and print @.",["X","ERR","STOP"],"Try ValueError input",x=>[[["08"],8],[["abc"],x]]);
  add("m7_e1",
    "Empieza con saldo 1000. Separa el control del PIN de las operaciones. Solo tras acertar lee el movimiento y el importe. Formatea el saldo con dos decimales.",
    "Start with a balance of 1000. Check the PIN separately. Read the operation and amount only after success. Format the balance with two decimals.",
    "¿Qué instrucción permite abandonar el bucle al acertar el PIN?", "Which statement exits the loop on a correct PIN?", ["break","continue","pass"],
    "Saldo inicial @. Lee D o R y luego el importe. Suma el depósito o resta la retirada e imprime el saldo con dos decimales.", "Start at @. Read D or R and then the amount. Add deposits or subtract withdrawals and print the balance to two decimals.",[50,80,100],"input input",x=>[[["D","5"],(x+5).toFixed(2)],[["R","2.5"],(x-2.5).toFixed(2)]]);
  add("m8_l1",
    "Abre el archivo primero para escritura y después para lectura en dos bloques with separados. Cada línea necesita su salto. Quítalo al imprimir para no duplicarlo.",
    "Use separate with blocks for writing and reading. Give each line a newline and strip it before printing to avoid double spacing.",
    "¿Qué modo de apertura sobrescribe un archivo existente?", "Which file mode replaces existing content?", ["w","a","r"],
    "Con dos bloques with escribe @ en /tmp/test.txt y luego lee e imprime su contenido.", "Use two with blocks to write @ to /tmp/test.txt and then read and print its contents.",names,"With With write read",x=>x);
  add("m8_l2",
    "Importa los dos módulos. Pi es un atributo y la raíz es una función. Los dos extremos del intervalo son posibles con randint.",
    "Import both modules. Pi is an attribute and square root is a function. randint includes both endpoints.",
    "¿Qué módulo incluye sqrt y pi?", "Which module contains sqrt and pi?", ["math","random","datetime"],
    "Importa math y usa sqrt para imprimir la raíz de @ como decimal.", "Import math and use sqrt to print the square root of @ as a float.",[25,64,81],"sqrt",x=>Math.sqrt(x).toFixed(1));
  add("m8_l3",
    "Guarda nombre y edad como atributos de self. El método debe devolver el sonido. Combina después el nombre del objeto con el resultado del método.",
    "Store name and age on self. The method should return the sound. Combine the object’s name and method result afterwards.",
    "¿Qué método inicializa los atributos al crear una instancia?", "Which method initializes attributes on a new instance?", ["__init__","__str__","__len__"],
    "Define una clase con __init__ que guarde un nombre. Crea un objeto llamado @ e imprime su atributo de nombre.", "Define a class with __init__ storing a name. Create an object named @ and print its name attribute.",names,"ClassDef FunctionDef Attribute",x=>x);
  add("m8_e1",
    "Organiza el programa en tres pasos. Define Libro, crea el catálogo inicial y recórrelo mostrando sus claves. Después lee los datos nuevos, inserta el objeto y cuenta las claves.",
    "Define Libro, build the initial catalog and iterate over its keys. Then read new details, insert the object and count the keys.",
    "¿Qué función cuenta las claves de un catálogo?", "Which function counts catalog keys?", ["len","sum","min"],
    "Crea una clase Libro que guarde un título. Usa un diccionario para asociar la clave @ a un Libro con título Py. Lee la clave e imprime el título o X si falta.", "Define a Libro class storing a title. Use a dictionary mapping @ to a Libro titled Py. Read a key and print its title or X if absent.",names,"ClassDef Dict input Attribute",x=>[[[x],"Py"],[["Z"],"X"]]);
  // These names and types are part of the written instructions.
  tasks.m1_l1.fields = tasks.m1_e1.fields = x=>({nombre:x});
  tasks.m1_l3.fields = tasks.m2_l2.fields = x=>({n:x});
  tasks.m5_l3.fields = x=>({nombre:x,edad:8});
  tasks.final = {
    write:["Define una función que reciba una lista de enteros y devuelva la suma de los que sean mayores o iguales a @. Lee una línea con enteros separados por espacios, llama a la función e imprime el resultado. Si ninguno cumple, imprime 0.",
    "Define a function that takes a list of integers and returns the sum of those at least @. Read a line of space-separated integers, call the function and print the result. Print 0 when none qualify."],
    target:numbers,required:"FunctionDef Return input split", tests:x=>[[["1 "+x+" 9"],x+9],[["1 2"],0],[[x+" "+x],2*x]]
  };
})(window.PVTasks);
