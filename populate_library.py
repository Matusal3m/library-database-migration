import random

# Configurações
num_livros = 500
num_alunos = 500

# Dados base
autores_base = [
    "Machado de Assis", "Eça de Queirós", "Halliday", "Resnick",
    "José de Alencar", "Guimarães Rosa", "Graciliano Ramos",
    "George Orwell", "Karl Marx", "Adam Smith", "Immanuel Kant",
    "Platão", "Aristóteles", "Tolkien", "J.K. Rowling",
    "Rick Riordan", "Suzanne Collins", "Antoine de Saint-Exupéry"
]

categorias = [
    "Romance", "Didático", "Computação", "História",
    "Filosofia", "Sociologia", "Biologia", "Economia",
    "Fantasia", "Infantil", "Clássico", "Política"
]

separadores = [", ", " / ", " \\ ", " & ", " e "]

# Script inicial
sql = """
CREATE DATABASE IF NOT EXISTS biblioteca;
USE biblioteca;

DROP TABLE IF EXISTS livro;
CREATE TABLE livro (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    autor VARCHAR(255) NOT NULL,
    categoria VARCHAR(100)
);

DROP TABLE IF EXISTS aluno;
CREATE TABLE aluno (
    matricula VARCHAR(20) PRIMARY KEY,
    sala VARCHAR(10) NOT NULL
);

INSERT INTO livro (titulo, autor, categoria) VALUES
"""

# Gerar livros
livros = []
for i in range(1, num_livros + 1):
    titulo = f"Livro {i}"
    num_autores = random.randint(1, 3)
    autores = random.sample(autores_base, num_autores)
    autor_str = autores[0]
    for a in autores[1:]:
        autor_str += random.choice(separadores) + a
    categoria = random.choice(categorias)
    livros.append(f"('{titulo}', '{autor_str}', '{categoria}')")

sql += ",\n".join(livros) + ";\n\n"

# Inserir alunos
sql += "INSERT INTO aluno (matricula, sala) VALUES\n"

salas = [f"{ano}{turma}" for ano in range(1, 4) for turma in ["A", "B", "C"]]
alunos = []
for i in range(1, num_alunos + 1):
    matricula = f"2025{i:04d}"
    sala = random.choice(salas)
    alunos.append(f"('{matricula}', '{sala}')")

sql += ",\n".join(alunos) + ";\n"

# Salvar no arquivo
with open("biblioteca_populada.sql", "w", encoding="utf-8") as f:
    f.write(sql)

print("Arquivo 'biblioteca_populada.sql' gerado com sucesso!")
