<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Employee;

class EmployeeController extends Controller {
    public function store (Request $request) {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:employees,email',
            'phone' => 'nullable|string|max:255',
            'job_title' => 'required|string|max:255',
            'salary' => 'required|numeric|min:0',
        ]);
        $employee = Employee::create([
            ...$validated,
            'created_by' => $request->user()->id,
        ]);
        return response()->json([
            'message' => 'Employee created successfully.',
            'data' => $employee,
        ], 201);
    }
    public function index (Request $request) {
        $employees = Employee::paginate(10);
        return response()->json([
            'data' => $employees,
        ]);
    }
    public function show (string $id) {
        $employee = Employee::find($id);
        if (!$employee) {
            return response()->json([
                'message' => 'Employee not found.'
            ], 404);
        }
        return response()->json([
            'data' => $employee,
        ]);
    }
    public function update(Request $request, string $id) {
        $employee = Employee::find($id);
        if (!$employee) {
            return response()->json([
                'message' => 'Employee not found.'
            ], 404);
        }
        $validated = $request->validate([
            'first_name' => 'sometimes|required|string|max:255',
            'last_name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|unique:employees,email,' . $id,
            'phone' => 'sometimes|nullable|string|max:255',
            'job_title' => 'sometimes|required|string|max:255',
            'salary' => 'sometimes|required|numeric|min:0',
        ]);
        $employee->update($validated);
        return response()->json([
            'message' => 'Employee updated successfully.',
            'data' => $employee->fresh(),
        ]);
    }
    public function destroy(string $id) {
        $employee = Employee::find($id);
        if (!$employee) {
            return response()->json([
                'message' => 'Employee not found.'
            ], 404);
        }
        $employee->delete();
        return response()->json([
            'message' => 'Employee deleted successfully.'
        ]);
    }
}
