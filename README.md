# Трекер завдань

Задачі, фільтри, коментарі, лайки, файли (до 20 МБ).

## Запуск
```bash
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
python manage.py makemigrations tasks
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
- Адмінка: http://127.0.0.1:8000/admin/
- Список: http://127.0.0.1:8000/
- Створення: http://127.0.0.1:8000/tasks/create/

## React-віджети
Зібраний файл уже є в `static/frontend`. Після змін у `frontend/`: `npm install && npm run build`.
