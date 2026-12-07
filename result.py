
students = ["Ali", "Sara", "Usman"]
marks = [85, 62, 35]

def get_grade(m):
    if m >= 80:
        return "A"
    elif m >= 60:
        return "B"
    elif m >= 40:
        return "C"
    else:
        return "Fail"

for i in range(len(students)):
    print(students[i], marks[i], "Grade:", get_grade(marks[i]))
