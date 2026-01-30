import { FileSystemItem } from './types';

export const INITIAL_FILES: Record<string, FileSystemItem> = {
  root: {
    id: 'root',
    name: 'root',
    type: 'folder',
    parentId: null,
    children: ['1', '2', '3'],
    isOpen: true,
  },
  '1': {
    id: '1',
    name: 'index.html',
    type: 'file',
    parentId: 'root',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My stIDE Project</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <h1>Hello from stIDE!</h1>
    <p>Edit this file to see changes live.</p>
    <button id="btn">Click me</button>
  </div>
  <script src="script.js"></script>
</body>
</html>`,
  },
  '2': {
    id: '2',
    name: 'style.css',
    type: 'file',
    parentId: 'root',
    content: `body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background-color: #1e1e1e;
  color: #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  margin: 0;
}

.container {
  text-align: center;
  padding: 2rem;
  background: #252526;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
}

h1 {
  color: #61dafb;
}

button {
  background: #007acc;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  font-size: 1rem;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 1rem;
}

button:hover {
  background: #005fa3;
}`,
  },
  '3': {
    id: '3',
    name: 'script.js',
    type: 'file',
    parentId: 'root',
    content: `console.log('Script loaded!');

document.getElementById('btn').addEventListener('click', () => {
  alert('Button clicked!');
  console.log('Button clicked at ' + new Date().toLocaleTimeString());
});`,
  }
};
