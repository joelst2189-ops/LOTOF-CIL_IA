# 🎯 LOTO-FACIL ANALYSIS SYSTEM

Sistema inteligente para análise e geração de palpites para a Lotofácil usando análise estatística avançada.

## 🚀 Como Usar

### Opção 1: Script Batch (Recomendado para Windows)

1. **Abrir o Sistema:**
   - Dê um duplo clique em `ABRIR_LOTOFACIL.bat`
   - O navegador abrirá automaticamente em `http://localhost:5173`
   - Aguarde alguns segundos para o servidor iniciar

2. **Usar os Palpites:**
   - Clique em **"Palpites Recomendados"** no menu lateral
   - Veja os 10 palpites gerados com análise estatística
   - Clique em **"Copiar"** para copiar o palpite para a área de transferência
   - Cole nos seus formulários de jogo

### Opção 2: Script PowerShell (Windows moderno)

1. Abra o PowerShell como administrador
2. Execute: `.\ABRIR_LOTOFACIL.ps1`
3. Siga os passos da Opção 1

### Opção 3: Terminal/Prompt de Comando

1. Abra o terminal na pasta do projeto
2. Execute: `npm run dev`
3. Acesse `http://localhost:5173` no navegador

---

## 📊 Recursos do Sistema

### 🎯 Palpites Recomendados
- **10 palpites** gerados com base em análise estatística
- Baseados nos **últimos 10 sorteios**
- Todos validados com critérios rigorosos:
  - ✓ Balanceamento de pares/ímpares
  - ✓ Soma entre 180-220
  - ✓ 4-6 números primos
  - ✓ 3-5 números Fibonacci
  - ✓ 4-6 múltiplos de 3
  - ✓ 9-11 números na moldura
  - ✓ Máximo 4 números sequenciais
  - ✓ 8-10 repetidos do sorteio anterior

### 📈 Dashboard
- Estatísticas dos últimos sorteios
- Números mais frequentes
- Tendências e padrões

### 🔍 Análise Detalhada
- Análise completa de cada sorteio
- Estatísticas por números
- Histórico de resultados

### ⚙️ Gerador Personalizado
- Crie seus próprios palpites
- Fixe ou exclua números
- Gere aleatoriamente ou com padrões

---

## 🔄 Regenerar Palpites

Para gerar novos palpites baseado nos últimos sorteios:

### Opção 1: Usar o Script Batch
- Dê duplo clique em `gerar_novos_palpites.bat`
- Aguarde a geração
- Os dados serão salvos automaticamente

### Opção 2: Terminal/Prompt
```bash
python gerador_palpites.py
```

### Como Funciona:
1. Script busca os últimos 10 sorteios (via API ou dados locais)
2. Analisa padrões estatísticos
3. Gera 10 combinações que atendem aos critérios
4. Salva os dados em `src/services/palpites.json`
5. Interface React carrega os dados automaticamente

---

## 📁 Estrutura do Projeto

```
lotofacil/
├── ABRIR_LOTOFACIL.bat          ← Script para iniciar o sistema
├── ABRIR_LOTOFACIL.ps1          ← Script PowerShell (alternativa)
├── gerar_novos_palpites.bat     ← Script para gerar novos palpites
├── gerador_palpites.py          ← Motor de geração (Python)
├── INSTRUCOES.md                ← Este arquivo
│
├── src/
│   ├── pages/
│   │   ├── Palpites.jsx         ← Página com palpites recomendados ⭐
│   │   ├── Palpites.css
│   │   ├── Dashboard.jsx        ← Dashboard principal
│   │   ├── Analysis.jsx         ← Análises detalhadas
│   │   └── Generator.jsx        ← Gerador personalizado
│   │
│   ├── services/
│   │   ├── palpites.json        ← Dados dos 10 palpites
│   │   ├── mockData.js
│   │   ├── api.js
│   │   └── storage.js
│   │
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   ├── Ball.jsx
│   │   └── StatCard.jsx
│   │
│   ├── utils/
│   │   └── analysis.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
├── vite.config.js
└── index.html
```

---

## ⚙️ Configuração

### Requisitos:
- **Node.js** 16+ instalado
- **Python** 3.8+ (apenas para regenerar palpites)
- **Navegador moderno** (Chrome, Firefox, Edge, Safari)

### Instalação Inicial:
```bash
npm install
```

### Desenvolvimento:
```bash
npm run dev
```

### Build para Produção:
```bash
npm run build
```

---

## 📊 Entendendo os Filtros Estatísticos

### 1. Balanceamento Fundamental
- **Pares e Ímpares:** 8-7 ou 7-8 (bem equilibrado)
- **Soma:** 180-220 (distribuição natural)

### 2. Grupos Específicos
- **Primos:** 4-6 (2, 3, 5, 7, 11, 13, 17, 19, 23)
- **Fibonacci:** 3-5 (1, 2, 3, 5, 8, 13, 21)
- **Múltiplos de 3:** 4-6 (3, 6, 9, 12, 15, 18, 21, 24)

### 3. Visuais e Posicionais
- **Moldura:** 9-11 números nas bordas
- **Centro:** 4-6 números no meio
- **Linhas/Colunas:** Cada linha/coluna deve ter 2-4 números (nenhuma vazia, nenhuma cheia)
- **Sequências:** Máximo de 4 números seguidos

### 4. Continuidade
- **Repetidos:** 8-10 do sorteio anterior (mantém continuidade)

---

## 💡 Dicas de Uso

### Para Melhor Resultado:
1. **Use os palpites com alta confiança** (aqueles com 10 repetidos)
2. **Combine palpites** - escolha números de vários palpites diferentes
3. **Acompanhe tendências** - veja quais números saem com frequência
4. **Diversifique** - não jogue sempre os mesmos números

### Estatísticas Gerais:
- Média de soma: **191** (bem centrada)
- Média de repetidos: **9.1** (ótima continuidade)
- Números mais frequentes: 4, 5, 6, 9, 10, 11, 12, 14, 15, 17, 20, 21, 22, 23, 25

---

## 🐛 Solução de Problemas

### Problema: Não consegue abrir o arquivo .bat
**Solução:**
- Clique com botão direito → "Executar como administrador"
- Ou use o PowerShell (ABRIR_LOTOFACIL.ps1)

### Problema: Porta 5173 já está em uso
**Solução:**
- Feche outros processos de desenvolvimento
- Ou mude a porta no `vite.config.js`

### Problema: Python não encontrado
**Solução:**
- Instale Python de https://www.python.org/
- Durante a instalação, marque "Add Python to PATH"

### Problema: Dependências não instalam
**Solução:**
- Delete a pasta `node_modules`
- Delete `package-lock.json`
- Execute `npm install` novamente

---

## 📞 Suporte

Para dúvidas ou sugestões:
1. Verifique os logs no console do navegador (F12)
2. Verifique o terminal onde rodou `npm run dev`
3. Consulte a análise de números na aba "Análises Detalhadas"

---

## 📝 Changelog

### v1.0.0 (Atual)
- ✅ Palpites recomendados com análise estatística
- ✅ Dashboard com estatísticas
- ✅ Análises detalhadas por sorteio
- ✅ Gerador personalizado
- ✅ Scripts de automação
- ✅ Validação rigorosa de critérios

---

**Desenvolvido com ❤️ usando Python + React + Vite**

*Lembre-se: Este sistema é uma ferramenta de análise estatística. A Lotofácil é um jogo de azar onde a sorte é um fator importante. Use responsavelmente!*
