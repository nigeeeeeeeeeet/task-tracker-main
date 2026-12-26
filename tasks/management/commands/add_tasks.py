import random
from datetime import timedelta

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.utils import timezone

from tasks.models import Task

TITLES = [
    'Купити продукти', 'Зробити домашнє завдання', 'Прибрати в кімнаті', 'Полити квіти',
    'Подзвонити другу', 'Сходити на тренування', 'Прочитати 20 сторінок', 'Оплатити інтернет',
    'Приготувати вечерю', 'Вивчити нові англійські слова', 'Вигуляти собаку', 'Розібрати пошту',
    'Записатися до лікаря', 'Полагодити велосипед', 'Зробити резервну копію фото',
]


class Command(BaseCommand):
    help = 'Додає 10 випадкових завдань'

    def handle(self, *args, **options):
        # Автор: перший наявний користувач, щоб завдання можна було редагувати
        author = User.objects.order_by('-is_superuser', 'pk').first()
        for title in random.sample(TITLES, 10):
            Task.objects.create(
                title=title,
                status=random.choice(Task.Status.values),
                priority=random.choice(Task.Priority.values),
                due_date=timezone.localdate() + timedelta(days=random.randint(0, 20)),
                author=author,
            )
        self.stdout.write(self.style.SUCCESS('Додано 10 завдань'))
