# Security Spec: Legal Lectures Platform

## Data Invariants
1. A lecture must link to a valid `subjectId`.
2. Admin actions (Write/Update/Delete) are restricted strictly to `kekobeso12@gmail.com`.
3. All write operations must include a server timestamp.
4. Document IDs must be validated to prevent ID poisoning.

## The Dirty Dozen Payloads
1. Attempt to create a subject as an unauthenticated user. (Expected: DENIED)
2. Attempt to create a lecture as an authenticated student (not the admin). (Expected: DENIED)
3. Attempt to update a lecture's `uploadedBy` to a different UID. (Expected: DENIED)
4. Attempt to delete a subject as a student. (Expected: DENIED)
5. Attempt to use a 2MB string as a subject name. (Expected: DENIED)
6. Attempt to create a lecture with a missing `videoUrl`. (Expected: DENIED)
7. Attempt to inject a non-alphanumeric character in a document ID. (Expected: DENIED)
8. Attempt to update a lecture without updating `updatedAt`. (Expected: DENIED)
9. Attempt to read a user profile of another user. (Expected: DENIED - only self or admin)
10. Attempt to spoof the `admin` role in a user profile creation. (Expected: DENIED)
11. Attempt to bypass the server timestamp `request.time`. (Expected: DENIED)
12. Attempt to query for all lectures without being signed in. (Expected: DENIED)

## Test Runner (Logic Check)
The rules will implement:
- `isGlobalAdmin()`: `request.auth.token.email == 'kekobeso12@gmail.com' && request.auth.token.email_verified == true`.
- `isValidSubject()`: Schema validation for name, order, type.
- `isValidLecture()`: Schema validation for title, urls, types.
