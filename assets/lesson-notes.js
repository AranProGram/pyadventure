/* Breves introducciones para cada lección. Cada pareja contiene español e inglés. */
window.LESSON_NOTES = {
  m0_l1: [
    "Un programa ejecuta instrucciones en orden. Usa print() para mostrar un mensaje y comprobar que tu primera línea funciona.",
    "A program runs instructions in order. Use print() to display a message and see your first line work."
  ],
  m0_l2: [
    "Cada llamada a print() termina con un salto de línea. Combina varias llamadas para construir un pequeño saludo.",
    "Each print() call ends with a newline. Combine several calls to build a short greeting."
  ],
  m0_l3: [
    "Los errores cuentan qué salió mal. Lee la última línea del traceback y localiza la instrucción que debes revisar.",
    "Errors tell you what went wrong. Read the last traceback line and find the instruction to review."
  ],
  m1_l1: [
    "Una variable asocia un nombre con un valor. Elige nombres claros y usa = para asignarles datos.",
    "A variable associates a name with a value. Choose clear names and use = to assign data."
  ],
  m1_l2: [
    "Python distingue números enteros, decimales, texto y valores booleanos. Con type() puedes observar el tipo de cada valor.",
    "Python distinguishes integers, decimals, text and Boolean values. Use type() to inspect each value."
  ],
  m1_l3: [
    "Las f-strings insertan valores dentro de un texto. Escribe f antes de las comillas y coloca expresiones entre llaves.",
    "F-strings insert values into text. Put f before the quotes and expressions inside braces."
  ],
  m1_e1: [
    "Crea una tarjeta de presentación con variables y f-strings. Combina texto y números para darle un formato claro.",
    "Build an ID card with variables and f-strings. Combine text and numbers in a clear format."
  ],
  m2_l1: [
    "Los operadores permiten sumar, restar y hacer otros cálculos. Compara /, // y % para entender el cociente y el resto.",
    "Operators let you add, subtract and calculate. Compare /, // and % to understand division and remainders."
  ],
  m2_l2: [
    "Las comparaciones producen True o False. Con and, or y not puedes combinar condiciones para tomar decisiones.",
    "Comparisons produce True or False. Combine conditions with and, or and not to make decisions."
  ],
  m2_l3: [
    "input() recoge texto escrito por la persona. Si necesitas calcular, convierte ese texto con int() o float().",
    "input() reads text from the learner. Convert it with int() or float() when you need to calculate."
  ],
  m2_e1: [
    "Un conversor transforma temperaturas entre dos escalas. Lee la opción y el valor, aplica la fórmula y muestra el resultado.",
    "A converter translates temperatures between two scales. Read the option and value, apply the formula and display the result."
  ],
  m3_l1: [
    "if ejecuta un bloque cuando se cumple una condición. elif prueba otra posibilidad y else cubre el resto. La sangría agrupa las instrucciones.",
    "if runs a block when a condition is true. elif tests another possibility and else handles the rest. Indentation groups instructions."
  ],
  m3_l2: [
    "Un bucle for recorre una secuencia. Con range() puedes generar números y repetir una acción para cada uno.",
    "A for loop visits items in a sequence. Use range() to generate numbers and repeat an action for each."
  ],
  m3_l3: [
    "while repite un bloque mientras su condición sea verdadera. Actualiza la variable de control para que el bucle pueda terminar.",
    "while repeats a block while its condition is true. Update the control variable so the loop can finish."
  ],
  m3_e1: [
    "La calculadora combina entrada, operaciones y decisiones. Calcula el índice y elige una categoría con condiciones ordenadas.",
    "The calculator combines input, arithmetic and decisions. Calculate the index and choose a category with ordered conditions."
  ],
  m4_l1: [
    "Las cadenas son textos. Sus métodos permiten cambiar mayúsculas, quitar espacios y preparar mensajes para mostrarlos.",
    "Strings hold text. Their methods can change case, remove surrounding spaces and prepare messages for display."
  ],
  m4_l2: [
    "Un slice toma una parte del texto. split() lo divide en piezas y join() une piezas usando un separador.",
    "A slice takes part of a string. split() separates it into pieces and join() combines pieces with a separator."
  ],
  m4_e1: [
    "Este reto comprueba reglas sobre un texto. Usa len() y métodos de cadenas para evaluar cada condición.",
    "This challenge checks rules about a string. Use len() and string methods to evaluate each condition."
  ],
  m5_l1: [
    "Una lista guarda elementos en orden y puede cambiar. Usa índices para leerlos y métodos como append() para añadir elementos.",
    "A list stores ordered items and can change. Use indexes to read items and methods such as append() to add them."
  ],
  m5_l2: [
    "Puedes recorrer una lista con for. Si también necesitas la posición de cada elemento, enumerate() ofrece el índice y el valor.",
    "Use for to iterate over a list. If you also need each item's position, enumerate() provides the index and value."
  ],
  m5_l3: [
    "Las tuplas agrupan valores en orden y son inmutables. Al desempaquetarlas puedes asignar cada valor a un nombre.",
    "Tuples group ordered values and are immutable. Unpacking assigns each value to a name."
  ],
  m5_e1: [
    "Crea una lista de tareas y practica cómo añadir, quitar y ordenar elementos. Muéstralos con su número para que sean fáciles de seguir.",
    "Build a task list and practice adding, removing and sorting items. Number them when displaying the list."
  ],
  m6_l1: [
    "Un diccionario relaciona claves con valores. Usa una clave para consultar o actualizar un dato concreto.",
    "A dictionary maps keys to values. Use a key to look up or update a particular value."
  ],
  m6_l2: [
    "Un set guarda elementos únicos. La unión combina elementos y la intersección conserva los que comparten dos conjuntos.",
    "A set holds unique items. Union combines items and intersection keeps those shared by two sets."
  ],
  m6_e1: [
    "Organiza una agenda con diccionarios. Cada contacto puede guardar varios datos y la agenda permite buscarlo por una clave.",
    "Organize a contact book with dictionaries. Each contact can hold several details and be found by a key."
  ],
  m7_l1: [
    "Una función agrupa instrucciones que puedes reutilizar. Define una con def y ejecútala llamándola por su nombre.",
    "A function groups reusable instructions. Define one with def and run it by calling its name."
  ],
  m7_l2: [
    "Los parámetros reciben datos al llamar a una función. return devuelve un resultado que puedes guardar o usar en otro cálculo.",
    "Parameters receive data when a function is called. return gives back a result you can store or use in another calculation."
  ],
  m7_l3: [
    "try contiene una operación que podría fallar. except permite responder a una excepción concreta y continuar de forma controlada.",
    "try contains an operation that might fail. except handles a specific exception so the program can continue deliberately."
  ],
  m7_e1: [
    "Combina funciones y manejo de errores para simular un cajero. Comprueba las entradas y actualiza el saldo según la operación.",
    "Combine functions and exception handling to simulate an ATM. Check inputs and update the balance for each operation."
  ],
  m8_l1: [
    "Los archivos permiten guardar texto. with open() abre un archivo y lo cierra al salir del bloque; el modo indica si lees o escribes.",
    "Files let you store text. with open() closes the file after the block; the mode determines whether you read or write."
  ],
  m8_l2: [
    "Un módulo reúne funciones y datos que puedes importar. Explora math y random para reutilizar herramientas de la biblioteca estándar.",
    "A module groups functions and data you can import. Explore math and random to reuse standard-library tools."
  ],
  m8_l3: [
    "Una clase describe cómo crear objetos con datos y comportamientos. __init__ prepara cada instancia y los métodos definen lo que hace.",
    "A class describes how to create objects with data and behavior. __init__ prepares each instance and methods define what it does."
  ],
  m8_e1: [
    "El reto final reúne clases, diccionarios y entradas. Crea una pequeña biblioteca y añade un libro antes de mostrar el total.",
    "The final challenge combines classes, dictionaries and input. Build a small library and add a book before displaying the total."
  ]
};
