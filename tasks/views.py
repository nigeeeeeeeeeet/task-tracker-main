from django.contrib import messages
from django.contrib.auth.mixins import LoginRequiredMixin
from django.contrib.auth.views import redirect_to_login
from django.db.models import Count, Exists, OuterRef, Q
from django.shortcuts import get_object_or_404, redirect
from django.urls import reverse_lazy
from django.views import View
from django.views.generic import (
    ListView, DetailView, CreateView, UpdateView, DeleteView,
)

from .forms import CommentForm, TaskForm, TaskFilterForm
from .mixins import UserIsOwnerMixin
from .models import Comment, CommentLike, Task


class TaskListView(ListView):
    model = Task
    template_name = 'tasks/task_list.html'
    context_object_name = 'tasks'
    paginate_by = 10

    def get_queryset(self):
        queryset = super().get_queryset().select_related('author', 'assignee')
        self.filter_form = TaskFilterForm(self.request.GET or None)
        if self.filter_form.is_valid():
            data = self.filter_form.cleaned_data
            if data['q']:
                queryset = queryset.filter(
                    Q(title__icontains=data['q']) | Q(description__icontains=data['q'])
                )
            if data['mine'] and self.request.user.is_authenticated:
                queryset = queryset.filter(author=self.request.user)
        for name in ('status', 'priority'):
            values = [x for x in self.request.GET.getlist(name) if x]
            excluded = self.request.GET.getlist(f'{name}_not')
            if values:
                queryset = queryset.filter(**{f'{name}__in': values})
            if excluded:
                queryset = queryset.exclude(**{f'{name}__in': excluded})
        return queryset

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['filter_form'] = self.filter_form
        # Параметри фільтра без page — для посилань пагінації
        params = self.request.GET.copy()
        params.pop('page', None)
        context['querystring'] = params.urlencode()
        return context


class TaskDetailView(DetailView):
    model = Task
    template_name = 'tasks/task_detail.html'
    context_object_name = 'task'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        liked = CommentLike.objects.filter(
            comment=OuterRef('pk'), user_id=self.request.user.id)
        context['comments'] = (
            self.object.comments.select_related('author')
            .annotate(like_count=Count('likes'), is_liked=Exists(liked))
            .order_by('created_at')
        )
        context.setdefault('comment_form', CommentForm())
        return context

    def post(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return redirect_to_login(request.get_full_path())
        self.object = self.get_object()
        form = CommentForm(request.POST, request.FILES)
        if not form.is_valid():
            return self.render_to_response(self.get_context_data(comment_form=form))
        form.instance.task = self.object
        form.instance.author = request.user
        comment = form.save()
        messages.success(request, 'Коментар додано.')
        return redirect(comment)


class TaskCreateView(LoginRequiredMixin, CreateView):
    model = Task
    form_class = TaskForm
    template_name = 'tasks/task_form.html'

    def form_valid(self, form):
        form.instance.author = self.request.user  # автор встановлюється автоматично
        messages.success(self.request, 'Завдання успішно створено!')
        return super().form_valid(form)

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = 'Нове завдання'
        return context


class TaskUpdateView(LoginRequiredMixin, UserIsOwnerMixin, UpdateView):
    model = Task
    form_class = TaskForm
    template_name = 'tasks/task_form.html'

    def form_valid(self, form):
        messages.success(self.request, 'Завдання оновлено.')
        return super().form_valid(form)

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = 'Редагування завдання'
        return context


class TaskDeleteView(LoginRequiredMixin, UserIsOwnerMixin, DeleteView):
    model = Task
    template_name = 'tasks/task_confirm_delete.html'
    context_object_name = 'task'
    success_url = reverse_lazy('tasks:list')

    def form_valid(self, form):
        messages.success(self.request, 'Завдання видалено.')
        return super().form_valid(form)


class CommentUpdateView(LoginRequiredMixin, UserIsOwnerMixin, UpdateView):
    model = Comment
    form_class = CommentForm
    template_name = 'tasks/comment_form.html'


class CommentDeleteView(LoginRequiredMixin, UserIsOwnerMixin, DeleteView):
    model = Comment
    template_name = 'tasks/comment_confirm_delete.html'

    def get_success_url(self):
        return self.object.task.get_absolute_url()


class CommentLikeView(LoginRequiredMixin, View):
    """Перший POST ставить лайк, повторний знімає."""

    def post(self, request, pk):
        comment = get_object_or_404(Comment, pk=pk)
        like, created = CommentLike.objects.get_or_create(comment=comment, user=request.user)
        if not created:
            like.delete()
        return redirect(comment)
