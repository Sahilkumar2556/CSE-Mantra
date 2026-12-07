export const PROGRAMMING_SKILLS = [
  "C",
  "C++",
  "Python",
  "Java",
  "JavaScript",
  "HTML",
  "CSS",
  "SQL",
  "React",
] as const;

export type ProgrammingSkill = (typeof PROGRAMMING_SKILLS)[number];

type ProgrammingSkillDetails = {
  slug: string;
  logo: string;
  width: number;
  height: number;
};

export const PROGRAMMING_SKILL_DETAILS: Record<ProgrammingSkill, ProgrammingSkillDetails> = {
  C: { slug: "c", logo: "/logos/c.png", width: 1600, height: 1600 },
  "C++": { slug: "cpp", logo: "/logos/cpp.png", width: 512, height: 512 },
  Python: { slug: "python", logo: "/logos/python.png", width: 512, height: 512 },
  Java: { slug: "java", logo: "/logos/java.png", width: 512, height: 512 },
  JavaScript: { slug: "javascript", logo: "/logos/javascript.png", width: 512, height: 512 },
  HTML: { slug: "html", logo: "/logos/html.png", width: 512, height: 512 },
  CSS: { slug: "css", logo: "/logos/css.png", width: 512, height: 512 },
  SQL: { slug: "sql", logo: "/logos/sql.png", width: 512, height: 512 },
  React: { slug: "react", logo: "/logos/react.png", width: 512, height: 512 },
};

export type TopicGroup = {
  title: string;
  subtopics: string[];
};

export const PROGRAMMING_TOPICS: Record<ProgrammingSkill, TopicGroup[]> = {
  C: [
    { title: "C Fundamentals", subtopics: ["Program structure", "Compilation", "Comments", "Identifiers", "Variables", "Constants"] },
    { title: "Data Types & Operators", subtopics: ["Integer and floating-point types", "Character type", "Type conversion", "Arithmetic operators", "Relational and logical operators", "Bitwise operators"] },
    { title: "Input & Output", subtopics: ["printf", "scanf", "Format specifiers", "Character input and output"] },
    { title: "Control Flow", subtopics: ["if and switch", "for loops", "while loops", "do-while loops", "break and continue"] },
    { title: "Arrays & Strings", subtopics: ["One-dimensional arrays", "Multidimensional arrays", "C strings", "String library functions"] },
    { title: "Functions", subtopics: ["Declarations and definitions", "Parameters and return values", "Recursion", "Scope", "Storage classes"] },
    { title: "Pointers", subtopics: ["Address and dereference operators", "Pointer arithmetic", "Pointers and arrays", "Function pointers"] },
    { title: "Structures & Unions", subtopics: ["Structures", "Unions", "Enumerations", "typedef"] },
    { title: "Memory & Files", subtopics: ["malloc and calloc", "realloc and free", "File streams", "File modes", "File input and output"] },
    { title: "Preprocessor", subtopics: ["Preprocessor directives", "Macros", "Header files", "Conditional compilation"] },
  ],
  "C++": [
    { title: "C++ Fundamentals", subtopics: ["Program structure", "Namespaces", "Variables and constants", "Data types", "Type conversion"] },
    { title: "Operators & Control Flow", subtopics: ["Arithmetic and comparison operators", "Conditional statements", "Switch statements", "Loops", "Break and continue"] },
    { title: "Functions", subtopics: ["Function declarations", "Parameters and return values", "Default arguments", "Overloading", "Recursion"] },
    { title: "Arrays & Strings", subtopics: ["Arrays", "C-style strings", "std::string", "Multidimensional arrays"] },
    { title: "Pointers & References", subtopics: ["Pointers", "References", "Pointer arithmetic", "Dynamic allocation"] },
    { title: "Classes & Objects", subtopics: ["Classes", "Objects", "Constructors", "Destructors", "Access specifiers", "Static members"] },
    { title: "Object-Oriented Programming", subtopics: ["Encapsulation", "Inheritance", "Polymorphism", "Virtual functions", "Abstract classes"] },
    { title: "Templates & Exceptions", subtopics: ["Function templates", "Class templates", "Exception handling", "Custom exceptions"] },
    { title: "Standard Template Library", subtopics: ["Vectors and arrays", "Maps and sets", "Stacks and queues", "Iterators", "Algorithms"] },
    { title: "Memory Management", subtopics: ["Dynamic memory", "RAII", "Unique pointers", "Shared pointers", "Move semantics"] },
  ],
  Python: [
    { title: "Python Basics", subtopics: ["Python syntax", "Indentation", "Comments", "Variables", "Keywords", "Input and output"] },
    { title: "Data Types & Operators", subtopics: ["Numeric types", "Strings", "Booleans", "Type conversion", "Arithmetic operators", "Comparison operators", "Logical operators"] },
    { title: "Control Flow", subtopics: ["Conditional statements", "For loops", "While loops", "Break and continue", "Pass statement"] },
    { title: "Collections", subtopics: ["Lists", "Tuples", "Sets", "Dictionaries", "Indexing and slicing", "Comprehensions"] },
    { title: "Strings", subtopics: ["String methods", "String formatting", "F-strings", "String slicing"] },
    { title: "Functions", subtopics: ["Defining functions", "Parameters and arguments", "Return values", "Scope", "Lambda functions", "Recursion"] },
    { title: "Modules & Packages", subtopics: ["Import statements", "Standard library", "Packages", "Virtual environments", "pip"] },
    { title: "Files & Exceptions", subtopics: ["Reading files", "Writing files", "File modes", "Context managers", "Exception handling"] },
    { title: "Object-Oriented Programming", subtopics: ["Classes and objects", "Constructors", "Instance and class methods", "Inheritance", "Encapsulation", "Polymorphism"] },
    { title: "Iterators & Generators", subtopics: ["Iterables", "Iterators", "Generators", "Generator expressions"] },
  ],
  Java: [
    { title: "Java Fundamentals", subtopics: ["Program structure", "Variables and constants", "Primitive types", "Type casting", "Input and output"] },
    { title: "Operators & Control Flow", subtopics: ["Arithmetic and logical operators", "Conditional statements", "Switch expressions", "Loops", "Break and continue"] },
    { title: "Arrays & Strings", subtopics: ["Arrays", "Multidimensional arrays", "String", "StringBuilder", "String methods"] },
    { title: "Classes & Objects", subtopics: ["Classes", "Objects", "Constructors", "Fields and methods", "Access modifiers", "Static members"] },
    { title: "Object-Oriented Programming", subtopics: ["Encapsulation", "Inheritance", "Polymorphism", "Abstract classes", "Interfaces"] },
    { title: "Exceptions", subtopics: ["Exception hierarchy", "try and catch", "finally", "Checked and unchecked exceptions", "Custom exceptions"] },
    { title: "Collections & Generics", subtopics: ["Lists", "Sets", "Maps", "Iterators", "Generic types"] },
    { title: "Lambdas & Streams", subtopics: ["Functional interfaces", "Lambda expressions", "Stream operations", "Method references"] },
    { title: "Packages & Files", subtopics: ["Packages", "Imports", "File paths", "Reading and writing files", "Buffered streams"] },
    { title: "Concurrency", subtopics: ["Threads", "Runnable", "Synchronization", "Executors", "Concurrent collections"] },
  ],
  JavaScript: [
    { title: "JavaScript Fundamentals", subtopics: ["Syntax", "Variables", "Comments", "Strict mode", "Console output"] },
    { title: "Types & Operators", subtopics: ["Primitive types", "Objects", "Type conversion", "Equality", "Arithmetic and logical operators"] },
    { title: "Control Flow", subtopics: ["Conditionals", "Switch statements", "For loops", "While loops", "Loop control"] },
    { title: "Functions", subtopics: ["Function declarations", "Function expressions", "Arrow functions", "Parameters", "Scope and closures"] },
    { title: "Arrays & Objects", subtopics: ["Array methods", "Object properties", "Destructuring", "Spread and rest", "Map and Set"] },
    { title: "DOM & Events", subtopics: ["Selecting elements", "Updating elements", "Event listeners", "Event propagation", "Forms"] },
    { title: "Asynchronous JavaScript", subtopics: ["Callbacks", "Promises", "async and await", "Fetch API", "Error handling"] },
    { title: "Modules", subtopics: ["ES modules", "Imports and exports", "Default exports", "Dynamic imports"] },
    { title: "Browser APIs", subtopics: ["Timers", "Storage", "URL and URLSearchParams", "Web workers"] },
  ],
  HTML: [
    { title: "HTML Fundamentals", subtopics: ["Document structure", "Elements and attributes", "Nesting", "Comments", "Character entities"] },
    { title: "Text & Headings", subtopics: ["Headings", "Paragraphs", "Emphasis", "Quotes", "Code elements"] },
    { title: "Links & Images", subtopics: ["Anchor elements", "Relative and absolute paths", "Image elements", "Alternative text", "Figure and caption"] },
    { title: "Lists & Tables", subtopics: ["Ordered lists", "Unordered lists", "Description lists", "Table structure", "Table headers and captions"] },
    { title: "Forms", subtopics: ["Form elements", "Labels", "Input types", "Select and textarea", "Validation attributes"] },
    { title: "Semantic HTML", subtopics: ["Header and footer", "Navigation", "Main content", "Article and section", "Aside"] },
    { title: "Media & Embedded Content", subtopics: ["Audio", "Video", "Source elements", "Iframes", "Responsive media"] },
    { title: "Accessibility", subtopics: ["Landmarks", "Accessible names", "Keyboard navigation", "Accessible forms", "ARIA basics"] },
    { title: "Document Metadata", subtopics: ["Page title", "Meta description", "Viewport", "Link elements", "Script elements"] },
  ],
  CSS: [
    { title: "CSS Fundamentals", subtopics: ["Rulesets", "Selectors", "Declarations", "Comments", "Style sheets"] },
    { title: "Cascade & Specificity", subtopics: ["Cascade order", "Specificity", "Inheritance", "Layers", "Pseudo-classes"] },
    { title: "Box Model", subtopics: ["Content box", "Padding", "Borders", "Margins", "Box sizing"] },
    { title: "Typography & Color", subtopics: ["Font families", "Font sizing", "Text styling", "Color values", "Web fonts"] },
    { title: "Layout", subtopics: ["Display", "Positioning", "Flexbox", "Grid", "Overflow"] },
    { title: "Responsive Design", subtopics: ["Relative units", "Media queries", "Fluid layouts", "Responsive images", "Container queries"] },
    { title: "Visual Effects", subtopics: ["Backgrounds", "Borders and shadows", "Transforms", "Transitions", "Animations"] },
    { title: "Custom Properties", subtopics: ["Variable declarations", "Fallback values", "Theming", "Scope"] },
    { title: "Accessibility & States", subtopics: ["Focus styles", "Color contrast", "Reduced motion", "Hover and active states"] },
  ],
  SQL: [
    { title: "Relational Database Basics", subtopics: ["Tables and rows", "Columns and data types", "Primary keys", "Foreign keys"] },
    { title: "Querying Data", subtopics: ["SELECT", "Column aliases", "DISTINCT", "ORDER BY", "LIMIT and OFFSET"] },
    { title: "Filtering & Expressions", subtopics: ["WHERE", "Comparison operators", "AND and OR", "LIKE", "NULL checks", "CASE expressions"] },
    { title: "Aggregations", subtopics: ["Aggregate functions", "GROUP BY", "HAVING", "Counting and grouping"] },
    { title: "Joins", subtopics: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "Self joins"] },
    { title: "Subqueries & CTEs", subtopics: ["Scalar subqueries", "Correlated subqueries", "Common table expressions", "Recursive CTEs"] },
    { title: "Data Changes", subtopics: ["INSERT", "UPDATE", "DELETE", "Upserts"] },
    { title: "Schema & Constraints", subtopics: ["CREATE TABLE", "ALTER TABLE", "NOT NULL", "UNIQUE", "CHECK", "DEFAULT"] },
    { title: "Indexes & Transactions", subtopics: ["Index basics", "Transaction boundaries", "COMMIT", "ROLLBACK", "Isolation"] },
    { title: "Window Functions", subtopics: ["OVER clause", "Partitions", "Ranking functions", "Running totals"] },
  ],
  React: [
    { title: "React Fundamentals", subtopics: ["React elements", "Components", "Rendering", "Component composition"] },
    { title: "JSX", subtopics: ["JSX syntax", "Expressions", "Attributes", "Conditional rendering"] },
    { title: "Props & Events", subtopics: ["Passing props", "Children", "Event handlers", "Callback props"] },
    { title: "State", subtopics: ["Component state", "State updates", "Updating objects", "Updating arrays"] },
    { title: "Lists & Forms", subtopics: ["Rendering lists", "Keys", "Controlled inputs", "Form submission"] },
    { title: "Hooks", subtopics: ["useState", "useEffect", "useRef", "Custom hooks", "Rules of Hooks"] },
    { title: "Context & Reducers", subtopics: ["Context", "useContext", "useReducer", "Sharing state"] },
    { title: "Effects & Data", subtopics: ["Effect dependencies", "Cleanup", "Loading states", "Error states"] },
    { title: "Performance", subtopics: ["Memoization", "React.memo", "useMemo", "useCallback"] },
    { title: "Accessibility & Testing", subtopics: ["Semantic components", "Accessible forms", "Component tests", "User interaction tests"] },
  ],
};
