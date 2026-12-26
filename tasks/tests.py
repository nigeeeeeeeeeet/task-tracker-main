import tempfile

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings

from .models import Comment, Task


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class CommentTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user('owner')
        self.other = User.objects.create_user('other')
        self.task = Task.objects.create(title='T', author=self.owner)
        self.url = self.task.get_absolute_url()

    def test_flow(self):
        self.client.post(self.url, {'content': 'anon'})
        self.assertEqual(Comment.objects.count(), 0)

        self.client.force_login(self.owner)
        file = SimpleUploadedFile('a.txt', b'hi')
        self.client.post(self.url, {'content': 'ok', 'attachment': file})
        comment = Comment.objects.get()
        self.assertTrue(comment.attachment.name.startswith('attachments/'))
        self.assertContains(self.client.get(self.url), comment.attachment.url)
        base = f'/comments/{comment.pk}/'
        self.assertEqual(self.client.get(base + 'edit/').status_code, 200)

        self.client.force_login(self.other)
        self.assertEqual(self.client.get(base + 'edit/').status_code, 403)
        self.assertEqual(self.client.post(base + 'delete/').status_code, 403)
        self.client.post(base + 'like/')
        self.assertEqual(comment.likes.count(), 1)
        self.client.post(base + 'like/')
        self.assertEqual(comment.likes.count(), 0)

        self.client.force_login(self.owner)
        self.client.post(base + 'delete/')
        self.assertEqual(Comment.objects.count(), 0)

    def test_html_rejected(self):
        self.client.force_login(self.owner)
        file = SimpleUploadedFile('x.html', b'<script></script>')
        self.client.post(self.url, {'content': 'x', 'attachment': file})
        self.assertEqual(Comment.objects.count(), 0)


class FilterTests(TestCase):
    def test_many_and_excluded(self):
        for status in ('todo', 'in_progress', 'done'):
            Task.objects.create(title=status, status=status)
        titles = lambda url: sorted(t.title for t in self.client.get(url).context['tasks'])
        self.assertEqual(titles('/?status=todo&status=done'), ['done', 'todo'])
        self.assertEqual(titles('/?status_not=done'), ['in_progress', 'todo'])
