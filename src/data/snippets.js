export const LANGUAGES = [
  { id: 'all', name: 'All Languages', icon: 'Code' },
  { id: 'cpp', name: 'C++', extension: 'cpp', icon: 'Cpu' },
  { id: 'java', name: 'Java', extension: 'java', icon: 'Coffee' },
  { id: 'python', name: 'Python', extension: 'py', icon: 'FileCode' },
  { id: 'javascript', name: 'JavaScript', extension: 'js', icon: 'FileYellow' },
  { id: 'typescript', name: 'TypeScript', extension: 'ts', icon: 'FileBlue' },
  { id: 'go', name: 'Go', extension: 'go', icon: 'Zap' },
  { id: 'rust', name: 'Rust', extension: 'rs', icon: 'Shield' },
  { id: 'html', name: 'HTML / CSS', extension: 'html', icon: 'Layout' },
  { id: 'sql', name: 'SQL', extension: 'sql', icon: 'Database' },
  { id: 'drills', name: 'Syntax Drills', extension: 'txt', icon: 'Target' }
];

export const CATEGORIES = [
  { id: 'all', name: 'All Categories' },
  { id: 'algorithms', name: 'Algorithms' },
  { id: 'data_structures', name: 'Data Structures' },
  { id: 'web', name: 'Web & APIs' },
  { id: 'systems', name: 'Systems & Async' },
  { id: 'drills', name: 'Special Symbols Drill' }
];

export const SNIPPETS = [
  // C++ SNIPPETS
  {
    id: 'cpp_1',
    language: 'cpp',
    category: 'algorithms',
    title: 'QuickSort Partition Algorithm',
    difficulty: 'Medium',
    code: `int partition(std::vector<int>& arr, int low, int high) {
    int pivot = arr[high];
    int i = (low - 1);
    for (int j = low; j <= high - 1; j++) {
        if (arr[j] < pivot) {
            i++;
            std::swap(arr[i], arr[j]);
        }
    }
    std::swap(arr[i + 1], arr[high]);
    return (i + 1);
}`
  },
  {
    id: 'cpp_2',
    language: 'cpp',
    category: 'data_structures',
    title: 'Binary Tree In-Order Traversal',
    difficulty: 'Easy',
    code: `void inOrderTraversal(TreeNode* root, std::vector<int>& result) {
    if (root == nullptr) return;
    inOrderTraversal(root->left, result);
    result.push_back(root->val);
    inOrderTraversal(root->right, result);
}`
  },
  {
    id: 'cpp_3',
    language: 'cpp',
    category: 'systems',
    title: 'Template Matrix Class Pointer',
    difficulty: 'Hard',
    code: `template <typename T>
class Matrix {
private:
    std::vector<std::vector<T>> data;
public:
    Matrix(size_t rows, size_t cols) : data(rows, std::vector<T>(cols)) {}
    T& operator()(size_t r, size_t c) { return data.at(r).at(c); }
};`
  },

  // JAVA SNIPPETS
  {
    id: 'java_1',
    language: 'java',
    category: 'data_structures',
    title: 'LRU Cache Double Linked Node',
    difficulty: 'Medium',
    code: `public class LRUCache {
    private final int capacity;
    private final Map<Integer, Node> cache = new HashMap<>();

    public int get(int key) {
        if (!cache.containsKey(key)) return -1;
        Node node = cache.get(key);
        moveToHead(node);
        return node.value;
    }
}`
  },
  {
    id: 'java_2',
    language: 'java',
    category: 'web',
    title: 'Stream API Aggregation',
    difficulty: 'Easy',
    code: `List<String> filteredNames = userList.stream()
    .filter(user -> user.getAge() >= 21)
    .map(User::getName)
    .sorted(Comparator.naturalOrder())
    .collect(Collectors.toList());`
  },

  // PYTHON SNIPPETS
  {
    id: 'py_1',
    language: 'python',
    category: 'algorithms',
    title: 'Dynamic Programming Memoization',
    difficulty: 'Easy',
    code: `def memoize(fn):
    cache = {}
    def helper(*args):
        if args not in cache:
            cache[args] = fn(*args)
        return cache[args]
    return helper

@memoize
def fibonacci(n: int) -> int:
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)`
  },
  {
    id: 'py_2',
    language: 'python',
    category: 'data_structures',
    title: 'Binary Search Tree Insert',
    difficulty: 'Medium',
    code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def insert_into_bst(root: TreeNode, val: int) -> TreeNode:
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_into_bst(root.left, val)
    else:
        root.right = insert_into_bst(root.right, val)
    return root`
  },

  // JAVASCRIPT SNIPPETS
  {
    id: 'js_1',
    language: 'javascript',
    category: 'web',
    title: 'Async Retry Fetch Wrapper',
    difficulty: 'Medium',
    code: `async function fetchWithRetry(url, retries = 3, backoff = 1000) {
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(\`HTTP status \${res.status}\`);
        return await res.json();
    } catch (err) {
        if (retries <= 0) throw err;
        await new Promise(resolve => setTimeout(resolve, backoff));
        return fetchWithRetry(url, retries - 1, backoff * 2);
    }
}`
  },
  {
    id: 'js_2',
    language: 'javascript',
    category: 'systems',
    title: 'Custom Event Emitter',
    difficulty: 'Medium',
    code: `class EventEmitter {
    constructor() {
        this.events = new Map();
    }
    on(event, listener) {
        if (!this.events.has(event)) this.events.set(event, []);
        this.events.get(event).push(listener);
    }
    emit(event, ...args) {
        if (this.events.has(event)) {
            this.events.get(event).forEach(fn => fn(...args));
        }
    }
}`
  },

  // TYPESCRIPT SNIPPETS
  {
    id: 'ts_1',
    language: 'typescript',
    category: 'web',
    title: 'Zod API Response Validator',
    difficulty: 'Medium',
    code: `import { z } from 'zod';

export const UserSchema = z.object({
    id: z.string().uuid(),
    username: z.string().min(3).max(20),
    email: z.string().email(),
    roles: z.array(z.enum(['admin', 'user', 'guest'])),
    createdAt: z.date()
});

export type User = z.infer<typeof UserSchema>;`
  },
  {
    id: 'ts_2',
    language: 'typescript',
    category: 'algorithms',
    title: 'Generic Stack Implementation',
    difficulty: 'Easy',
    code: `class Stack<T> {
    private items: T[] = [];
    push(item: T): void {
        this.items.push(item);
    }
    pop(): T | undefined {
        return this.items.pop();
    }
    peek(): T | undefined {
        return this.items[this.items.length - 1];
    }
    get isEmpty(): boolean {
        return this.items.length === 0;
    }
}`
  },

  // GO SNIPPETS
  {
    id: 'go_1',
    language: 'go',
    category: 'systems',
    title: 'Concurrent Worker Pool Channels',
    difficulty: 'Hard',
    code: `func worker(id int, jobs <-chan int, results chan<- int) {
    for j := range jobs {
        fmt.Printf("worker %d started job %d\\n", id, j)
        time.Sleep(time.Millisecond * 100)
        results <- j * 2
    }
}

func main() {
    jobs := make(chan int, 100)
    results := make(chan int, 100)
    for w := 1; w <= 3; w++ {
        go worker(w, jobs, results)
    }
}`
  },

  // RUST SNIPPETS
  {
    id: 'rs_1',
    language: 'rust',
    category: 'systems',
    title: 'Arc Mutex Safe State Sharing',
    difficulty: 'Hard',
    code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];

    for _ in 0..10 {
        let counter_clone = Arc::clone(&counter);
        let handle = thread::spawn(move || {
            let mut num = counter_clone.lock().unwrap();
            *num += 1;
        });
        handles.push(handle);
    }
}`
  },

  // HTML / CSS SNIPPETS
  {
    id: 'html_1',
    language: 'html',
    category: 'web',
    title: 'Modern Glassmorphic Card UI',
    difficulty: 'Easy',
    code: `<div class="card glass-panel">
  <header class="card-header">
    <h2 class="text-xl font-bold text-cyan-400">DevType Pro</h2>
    <span class="badge badge-primary">Active</span>
  </header>
  <p class="text-gray-300">Master code syntax with precision metrics.</p>
  <button class="btn btn-glow">Start Drill</button>
</div>`
  },

  // SQL SNIPPETS
  {
    id: 'sql_1',
    language: 'sql',
    category: 'data_structures',
    title: 'Window Function Ranking Query',
    difficulty: 'Medium',
    code: `WITH RankedSales AS (
    SELECT 
        employee_id,
        department_id,
        sales_amount,
        DENSE_RANK() OVER (
            PARTITION BY department_id 
            ORDER BY sales_amount DESC
        ) AS rank_in_dept
    FROM employee_sales
)
SELECT * FROM RankedSales WHERE rank_in_dept <= 3;`
  },

  // SYNTAX DRILLS (SPECIAL SYMBOLS FOCUS)
  {
    id: 'drill_1',
    language: 'drills',
    category: 'drills',
    title: 'Brackets, Arrows & Semicolons',
    difficulty: 'Hard',
    code: `const fn = (a, b) => { return [a.filter(x => x !== null), { ...b, key: "val" }]; };
auto ptr = std::make_unique<DataStruct>(args->get(0));
if (res[i] != nullptr && count <= 100) { list.append(&res[i]); }`
  },
  {
    id: 'drill_2',
    language: 'drills',
    category: 'drills',
    title: 'Operators & Pointers Blast',
    difficulty: 'Hard',
    code: `T* operator->() { return &(this->data[index++]); }
val res = dict.getOrElse("key", () => Array(1, 2, 3));
fn main() -> Result<(), Box<dyn Error>> { let mut map = HashMap::new(); }`
  }
];
