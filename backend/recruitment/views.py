from rest_framework import viewsets, filters
from rest_framework.permissions import AllowAny
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Candidate, Interview
from .serializers import CandidateSerializer, InterviewSerializer

class CandidateViewSet(viewsets.ModelViewSet):
    queryset = Candidate.objects.select_related('branch', 'position').all()
    serializer_class = CandidateSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['full_name', 'phone', 'email']
    ordering_fields = ['created_at', 'full_name']

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        candidate = self.get_object()
        new_status = request.data.get('status')
        note = request.data.get('note', '')

        candidate.status = new_status
        if note:
            candidate.note = note
        candidate.save()

        return Response({'message': 'Cập nhật trạng thái thành công!', 'status': new_status})

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        return Response({
            'total': Candidate.objects.count(),
            'new': Candidate.objects.filter(status='new').count(),
            'interviewing': Candidate.objects.filter(status='scheduled').count(),
            'passed': Candidate.objects.filter(status='interviewed').count(),
            'onboarded': Candidate.objects.filter(status='onboarded').count(),
        })



class InterviewViewSet(viewsets.ModelViewSet):
    queryset = Interview.objects.select_related('candidate__position', 'candidate__branch').all()
    serializer_class = InterviewSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['interview_date']