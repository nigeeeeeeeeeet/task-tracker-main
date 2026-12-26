from django import forms
from .models import Comment, Task


class TaskForm(forms.ModelForm):
    class Meta:
        model = Task
        fields = ['title', 'description', 'status', 'priority', 'due_date', 'assignee', 'attachment']
        widgets = {
            'attachment': forms.ClearableFileInput(attrs={'class': 'form-control'}),
            'title': forms.TextInput(attrs={'class': 'form-control'}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'status': forms.Select(attrs={'class': 'form-select'}),
            'priority': forms.Select(attrs={'class': 'form-select'}),
            'due_date': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
            'assignee': forms.Select(attrs={'class': 'form-select'}),
        }


class TaskFilterForm(forms.Form):
    """Форма фільтрації списку завдань (GET-запит)."""
    q = forms.CharField(
        label='Пошук', required=False,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Назва або опис'}),
    )
    status = forms.ChoiceField(
        label='Статус', required=False,
        choices=[('', 'Усі статуси')] + Task.Status.choices,
        widget=forms.Select(attrs={'class': 'form-select'}),
    )
    priority = forms.ChoiceField(
        label='Пріоритет', required=False,
        choices=[('', 'Усі пріоритети')] + Task.Priority.choices,
        widget=forms.Select(attrs={'class': 'form-select'}),
    )
    mine = forms.BooleanField(
        label='Лише мої завдання', required=False,
        widget=forms.CheckboxInput(attrs={'class': 'form-check-input'}),
    )


from django.contrib.auth.forms import AuthenticationForm


class BootstrapAuthenticationForm(AuthenticationForm):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            field.widget.attrs['class'] = 'form-control'


class CommentForm(forms.ModelForm):
    class Meta:
        model = Comment
        fields = ['content', 'attachment']
        widgets = {
            'content': forms.Textarea(attrs={'class': 'form-control', 'rows': 3}),
            'attachment': forms.ClearableFileInput(attrs={'class': 'form-control'}),
        }
