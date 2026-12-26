from django.conf import settings
from django.db import models
from django.urls import reverse
from django.utils import timezone

from .validators import AUDIO, IMAGES, VIDEOS, validate_extension, validate_size


class Attachment(models.Model):
    attachment = models.FileField(
        'Файл', upload_to='attachments/%Y/%m/', blank=True,
        validators=[validate_extension, validate_size],
    )

    class Meta:
        abstract = True

    @property
    def attachment_kind(self):
        ext = self.attachment.name.rsplit('.', 1)[-1].lower()
        for kind, extensions in (('image', IMAGES), ('video', VIDEOS), ('audio', AUDIO)):
            if ext in extensions:
                return kind
        return 'file'


class Task(Attachment):
    class Status(models.TextChoices):
        TODO = 'todo', 'До виконання'
        IN_PROGRESS = 'in_progress', 'У роботі'
        DONE = 'done', 'Виконано'

    class Priority(models.TextChoices):
        LOW = 'low', 'Низький'
        MEDIUM = 'medium', 'Середній'
        HIGH = 'high', 'Високий'

    title = models.CharField('Назва', max_length=200)
    description = models.TextField('Опис', blank=True)
    status = models.CharField(
        'Статус', max_length=20,
        choices=Status.choices, default=Status.TODO,
    )
    priority = models.CharField(
        'Пріоритет', max_length=20,
        choices=Priority.choices, default=Priority.MEDIUM,
    )
    due_date = models.DateField('Термін виконання', null=True, blank=True)
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name='Автор',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='created_tasks',
    )
    assignee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name='Виконавець',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='assigned_tasks',
    )
    created_at = models.DateTimeField('Створено', auto_now_add=True)
    updated_at = models.DateTimeField('Оновлено', auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Завдання'
        verbose_name_plural = 'Завдання'

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse('tasks:detail', kwargs={'pk': self.pk})

    @property
    def is_overdue(self):
        return (
            self.due_date is not None
            and self.status != self.Status.DONE
            and self.due_date < timezone.localdate()
        )


class Comment(Attachment):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='comments')
    content = models.TextField('Коментар', max_length=2000)
    created_at = models.DateTimeField('Створено', auto_now_add=True)

    class Meta:
        ordering = ['created_at']
        verbose_name = 'Коментар'
        verbose_name_plural = 'Коментарі'

    def __str__(self):
        return f'{self.author}: {self.content[:40]}'

    def get_absolute_url(self):
        return f'{self.task.get_absolute_url()}#comment-{self.pk}'


class CommentLike(models.Model):
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, related_name='likes')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='comment_likes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(
            fields=['comment', 'user'], name='unique_comment_like')]
