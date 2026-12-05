# claude-skills

Личная коллекция скиллов для Claude Code (~2000 штук), собранная в один репозиторий.

## Установка одной командой

Скрипт скачивает этот репозиторий и копирует все скиллы в `~/.claude/skills`
(папку, где Claude Code ищет пользовательские скиллы). После установки нужно
перезапустить Claude Code / открыть новую сессию — скиллы подхватятся сами.

### Windows (PowerShell)

```powershell
irm https://raw.githubusercontent.com/VoyagerPlayYT/claude-skills/main/install.ps1 | iex
```

### macOS / Linux (bash)

```bash
curl -fsSL https://raw.githubusercontent.com/VoyagerPlayYT/claude-skills/main/install.sh | bash
```

## Своя папка установки

**Windows:**

```powershell
$env:TEMP_INSTALL = "$HOME\install.ps1"
irm https://raw.githubusercontent.com/VoyagerPlayYT/claude-skills/main/install.ps1 -OutFile $env:TEMP_INSTALL
& $env:TEMP_INSTALL -Destination "D:\путь\куда\нужно\.claude\skills"
```

**macOS / Linux:**

```bash
curl -fsSL https://raw.githubusercontent.com/VoyagerPlayYT/claude-skills/main/install.sh | bash -s -- --dest "/свой/путь/.claude/skills"
```

## Что делает установщик

1. Скачивает архив репозитория (или клонирует его, если есть `git`).
2. Копирует все папки со скиллами в целевую директорию, не трогая файлы
   установщика (`install.ps1`, `install.sh`, `README.md`, `.gitignore`).
3. Существующие скиллы с таким же именем перезаписываются (обновляются).

## Вручную

Можно и без скрипта — просто склонировать репозиторий прямо в `~/.claude/skills`:

```bash
git clone https://github.com/VoyagerPlayYT/claude-skills.git ~/.claude/skills
```
