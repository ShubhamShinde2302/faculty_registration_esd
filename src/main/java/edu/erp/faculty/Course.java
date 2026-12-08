package edu.erp.faculty;

import java.util.List;

record Course(int id,String code,String name,int year,String term,List<Meeting> meetings) {
    boolean overlaps(Course other) {
        if (year != other.year || !term.equals(other.term)) return false;
        for (Meeting a : meetings) for (Meeting b : other.meetings) {
            if (a.day().equals(b.day()) && a.time().substring(0,5).compareTo(b.time().substring(6)) < 0
                && b.time().substring(0,5).compareTo(a.time().substring(6)) < 0) return true;
        }
        return false;
    }
}
