from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import json, logging, os
from pymongo import MongoClient

mongo_uri = 'mongodb://' + os.environ["MONGO_HOST"] + ':' + os.environ["MONGO_PORT"]
db = MongoClient(mongo_uri)['test_db']
todos_collection = db['todos']

class TodoListView(APIView):

    def get(self, request):
        try:
            todos_cursor = todos_collection.find()
            todos_list = []
            
            for todo in todos_cursor:
                todos_list.append({
                    'id': str(todo.get('_id')),
                    'description': todo.get('description', '')
                })
                
            return Response(todos_list, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
    def post(self, request):
        try:
            data = request.data if request.data else json.loads(request.body)
            description = data.get('description') or data.get('todo')

            if not description or not str(description).strip():
                return Response({'error': 'Description is required'}, status=status.HTTP_400_BAD_REQUEST)

            result = todos_collection.insert_one({'description': str(description).strip()})

            return Response({
                'id': str(result.inserted_id),
                'description': str(description).strip()
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)