from rest_framework import serializers
from .models import Candidate, Interview

class CandidateSerializer(serializers.ModelSerializer):
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    position_name = serializers.CharField(source='position.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    gender_display = serializers.CharField(source='get_gender_display', read_only=True)
    education_display = serializers.CharField(source='get_education_display', read_only=True)
    source_display = serializers.CharField(source='get_source_display', read_only=True)

    class Meta:
        model = Candidate
        fields = '__all__'



class InterviewSerializer(serializers.ModelSerializer):
    candidate_name = serializers.CharField(source='candidate.full_name', read_only=True)
    candidate_phone = serializers.CharField(source='candidate.phone', read_only=True)
    position_name = serializers.CharField(source='candidate.position.name', read_only=True)
    branch_name = serializers.CharField(source='candidate.branch.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Interview
        fields = '__all__'