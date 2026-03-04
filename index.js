import { MongoClient, ObjectId } from 'mongodb';
const client = new MongoClient('mongodb://127.0.0.1:27017');

async function addNewTodo(todosCollection, title) {
    try {
        const insert = await todosCollection.insertOne({
            title: title,
            done: false
        });

        console.log('Zadanie dodane.');
    } catch(err) {
        console.log('Błąd podczas dodawania!', err);
    }
}

async function showAllTodos(todosCollection) {
    try {
        let number = 1;
        const find = await todosCollection.find({}).toArray();

        const todosToDo = find.filter(todo => !todo.done);
        const todosDone = find.filter(todo => todo.done);

        if(find.length === 0) {
            console.log('Brak zadań.');
            return;
        }

        console.log(`# Lista zadań do zrobienia (niezakończone): ${todosToDo.length}`);

        for(const todo of todosToDo) {
            console.log(`${number++}. ID:[${todo._id}] ${todo.title}`);
        }

        console.log(`# Lista zadań zrobionych (zakończone): ${todosDone.length}`);

        for(const todo of todosDone) {
            console.log(`${number++}. ID:[${todo._id}] ${todo.title}`);
        }        

        
    } catch(err) {
        console.log('Błąd podczas wyświetlania listy!', err);
    }
}

async function markTaskAsDone(todosCollection, id) {
    try {
        const find = await todosCollection.find({
            _id: new ObjectId(id),
        }).toArray();

        if(find.length !== 1) {
            console.log('Nie ma takiego zadania!');
        } else if(find[0].done) {
            console.log('To zadanie było już zakończone!');
        } else {
            const update = await todosCollection.updateOne({
                _id: new ObjectId(id)
            }, {
                $set: {
                    done: true
                }
            })

            console.log('Zaktualizowano zadanie!');
        }


    } catch(err) {
        console.log('Błąd podczas aktualizacji zadania!', err);
    }
}

async function deleteTask(todosCollection, id) {
    try {
        const find = await todosCollection.find({
            _id: new ObjectId(id),
        }).toArray();

        if(find.length !== 1) {
            console.log('Nie ma takiego zadania!')
        } else {
            const remove = await todosCollection.deleteOne({
                _id: new ObjectId(id)
            }); 
            
            console.log('Zadanie zostało usunięte!');
        }

    } catch(err) {
        console.log('Błąd podczas usuwania!', err);
    }
}

async function deleteAllDoneTasks(todosCollection) {
    try {
        const removeAll = await todosCollection.deleteMany({
            done: true
        });

        console.log('Usunięto wszystkie zakończone zadania!');
    } catch(err) {
        console.log('Błąd podczas usuwania zadań!', err);
    }
}

async function doTheToDo(todosCollection) {
    const [command, ...args] = process.argv.slice(2);
    
    switch(command) {
        case 'add':
            await addNewTodo(todosCollection, args[0]);
        break;

        case 'list':
            await showAllTodos(todosCollection);
        break;

        case 'done':
            await markTaskAsDone(todosCollection, args[0]);
        break;

        case 'delete':
            await deleteTask(todosCollection, args[0]);
        break;

        case 'clean':
            await deleteAllDoneTasks(todosCollection);
        break;

        default:
            console.log('Nieznana komenda');
    }
}


async function run() {
    try {
        await client.connect();
        console.log('Połączenie udane!');

        const db = client.db('test');
        const todosCollection = db.collection('todos');

        await doTheToDo(todosCollection);

    } catch(err) {
        console.log('Błąd połączenia:', err);
    } finally {
        await client.close();
    }
}


run();